/* 在页面里跑一段 JS 并把结果打出来（调试用）
 * 用法：node tools/probe.js "<页面地址>" "<要执行的表达式>"
 */
'use strict';

const PORT = process.env.CDP_PORT || 9222;
const BASE = process.argv[2];
const EXPR = process.argv[3] || 'document.title';

async function main() {
  const list = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
  const page = list.find((t) => t.type === 'page');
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
  await send('Runtime.enable', {});
  const logs = [];
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.method === 'Runtime.consoleAPICalled' || msg.method === 'Runtime.exceptionThrown') {
      logs.push(JSON.stringify(msg.params).slice(0, 400));
    }
  });
  await send('Page.navigate', { url: BASE });
  await new Promise((r) => setTimeout(r, 1500));
  const res = await send('Runtime.evaluate', { expression: EXPR, returnByValue: true, awaitPromise: true });
  console.log('结果：', JSON.stringify(res.result && res.result.value));
  if (res.exceptionDetails) console.log('异常：', JSON.stringify(res.exceptionDetails).slice(0, 400));
  if (logs.length) console.log('页面日志：', logs.join('\n'));
  ws.close();
}

main().catch((e) => { console.error('失败：', e.message); process.exit(1); });
