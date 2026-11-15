/* 用 CDP 精确模拟 iPhone 视口，给每个页面截图。
 * 用法：
 *   1) 先起一个带调试端口的 Chrome：
 *      chrome --headless=new --remote-debugging-port=9222 --user-data-dir=... about:blank
 *   2) node tools/shot.js <index.html 的 file:// 地址> <输出目录>
 */
'use strict';

const fs = require('fs');
const path = require('path');

const BASE = process.argv[2];
const OUT = process.argv[3] || '.';
const TABS = process.env.SHOT_ONLY ? [process.env.SHOT_ONLY] : ['today', 'plan', 'review', 'jobs', 'more'];
const PORT = process.env.CDP_PORT || 9222;

async function main() {
  if (!BASE) throw new Error('缺少 index.html 地址');
  fs.mkdirSync(OUT, { recursive: true });

  const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
  const page = list.find((t) => t.type === 'page');
  if (!page) throw new Error('没有可用的页面 target');

  const ws = new WebSocket(page.webSocketDebuggerUrl);
  let seq = 0;
  const pending = new Map();
  const send = (method, params) => new Promise((resolve, reject) => {
    const id = ++seq;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    }
  });
  await new Promise((r) => ws.addEventListener('open', r, { once: true }));

  await send('Page.enable', {});
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390, height: 844, deviceScaleFactor: 2, mobile: true,
    screenWidth: 390, screenHeight: 844,
  });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });

  for (const tab of TABS) {
    await send('Page.navigate', { url: `${BASE}?tab=${tab}` });
    await new Promise((r) => setTimeout(r, 1300));
    if (process.env.SHOT_EXPR) {
      await send('Runtime.evaluate', { expression: process.env.SHOT_EXPR, returnByValue: true });
      await new Promise((r) => setTimeout(r, 600));
    }
    const metrics = await send('Runtime.evaluate', {
      expression: 'document.documentElement.clientWidth + "x" + document.documentElement.scrollWidth',
      returnByValue: true,
    });
    const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    const file = path.join(OUT, `iphone-${process.env.SHOT_NAME || tab}.png`);
    fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
    console.log(`shot ${tab}  视口x文档=${metrics.result.value}  ->  ${file}`);
  }
  ws.close();
}

main().catch((e) => { console.error('失败：', e.message); process.exit(1); });
