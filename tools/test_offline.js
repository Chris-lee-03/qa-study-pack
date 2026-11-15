/* 离线能力测试：联网打开一次 → 断网 → 刷新 → 还能不能用
 * node tools/test_offline.js <页面地址>
 * 需要先起带调试端口的 Chrome。
 */
'use strict';

const PORT = process.env.CDP_PORT || 9222;
const BASE = process.argv[2];

let pass = 0;
let fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass += 1; console.log('  ok  ' + name); } else { fail += 1; console.log('FAIL  ' + name + (extra ? '  → ' + extra : '')); }
}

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

  const evalJs = async (expr, awaitPromise) => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: !!awaitPromise });
    if (r.exceptionDetails) return { error: JSON.stringify(r.exceptionDetails.exception || r.exceptionDetails).slice(0, 200) };
    return r.result ? r.result.value : undefined;
  };

  await send('Page.enable', {});
  await send('Network.enable', {});
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });

  // 1. 联网打开一次，把离线包下全
  console.log('① 联网打开一次，等 Service Worker 装好');
  await send('Page.navigate', { url: BASE });
  await new Promise((r) => setTimeout(r, 1500));
  await evalJs("localStorage.clear(); if ('serviceWorker' in navigator) navigator.serviceWorker.ready.then(r => (r.active || navigator.serviceWorker.controller).postMessage({type:'precache'}))", false);
  await new Promise((r) => setTimeout(r, 4000));
  const state = await evalJs(`(async () => {
    const regs = await navigator.serviceWorker.getRegistrations();
    const keys = await caches.keys();
    let files = 0;
    for (const k of keys) { const c = await caches.open(k); files += (await c.keys()).length; }
    return JSON.stringify({ regs: regs.length, controlled: !!navigator.serviceWorker.controller, cache: keys.join(','), files: files });
  })()`, true);
  console.log('    ', state);
  const st = JSON.parse(state || '{}');
  ok('Service Worker 已注册', st.regs >= 1, state);
  ok('本页已被接管', st.controlled === true, state);
  ok('离线包文件数 >= 13', st.files >= 13, String(st.files));

  // 2. 断网
  console.log('② 断网（模拟飞行模式）');
  await send('Network.emulateNetworkConditions', { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 });

  // 3. 断网后刷新首页
  await send('Page.navigate', { url: BASE });
  await new Promise((r) => setTimeout(r, 2000));
  const offlineHome = await evalJs("JSON.stringify({ title: (document.querySelector('.head-title')||{}).textContent || '', hasStages: typeof PLAN === 'object' && PLAN.stages.length === 5, progress: (document.querySelector('.card-sub')||{}).textContent || '' })");
  console.log('    ', offlineHome);
  const oh = JSON.parse(offlineHome || '{}');
  ok('断网后首页能打开（不是白屏/错误页）', String(oh.title).includes('学习包'), offlineHome);
  ok('断网后脚本也都从缓存来了', oh.hasStages === true, offlineHome);

  // 3b. 关键回归：缓存里不能有"带跳转的响应"（Safari 会因此拒绝导航，报
  //     Response served by service worker has redirections）
  const redir = await evalJs("caches.match(new Request(location.origin + '/index.html')).then(r => (r ? String(r.redirected) : 'absent'))", true);
  console.log('    缓存里 /index.html 的 redirected 标志：', redir);
  ok('缓存里没有"带跳转的响应"', redir === 'absent' || redir === 'false', String(redir));

  // 3c. 按 Pages 的行为，/index.html 会 308 跳到 / —— 断网时打开它也必须能进 App
  await send('Page.navigate', { url: new URL('index.html', BASE).href });
  await new Promise((r) => setTimeout(r, 2000));
  const viaIndex = await evalJs("(document.querySelector('.head-title')||{}).textContent || 'EMPTY'");
  console.log('    断网打开 /index.html →', viaIndex);
  ok('断网打开 /index.html（会被 308 跳转）也能进 App', String(viaIndex).includes('学习包'), String(viaIndex));

  // 4. 断网 + 带查询串的导航（我们自己的 ?tab=，以前缓存匹配不上）
  await send('Page.navigate', { url: BASE + '?tab=bank' });
  await new Promise((r) => setTimeout(r, 2000));
  const offlineBank = await evalJs("JSON.stringify({ ok: typeof bankStats === 'function', text: document.body.textContent.slice(0, 40) })");
  console.log('    ', offlineBank);
  ok('断网后带 ?tab=bank 也能打开', JSON.parse(offlineBank || '{}').ok === true, offlineBank);

  // 5. 在线时请求一个不存在的文件：必须是 404，而且不能被写进缓存（否则以后一直白屏）
  await send('Page.navigate', { url: BASE });
  await new Promise((r) => setTimeout(r, 1200));
  const miss = await evalJs(`fetch('./not-cached-at-all.js').then(r => r.status + '|' + (r.headers.get('content-type')||'')).catch(e => 'ERR:' + e.message)`, true);
  console.log('    不存在的文件：', miss);
  ok('不存在的文件返回 404', String(miss).startsWith('404'), String(miss));
  const cachedMiss = await evalJs("caches.match('./not-cached-at-all.js').then(r => !!r)", true);
  ok('失败的响应没有被写进缓存', cachedMiss === false, String(cachedMiss));

  // 6. 恢复联网
  await send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await send('Page.navigate', { url: BASE });
  await new Promise((r) => setTimeout(r, 2000));
  const backOnline = await evalJs("JSON.stringify({ title: (document.querySelector('.head-title')||{}).textContent || '', online: navigator.onLine })");
  console.log('    ', backOnline);
  ok('恢复联网后正常', JSON.parse(backOnline || '{}').online === true, backOnline);

  console.log('');
  console.log(fail === 0 ? `离线测试全部通过：${pass} 项` : `${pass} 项通过，${fail} 项失败`);
  ws.close();
  process.exit(fail === 0 ? 0 : 1);
}

main().catch((e) => { console.error('失败：', e.message); process.exit(1); });
