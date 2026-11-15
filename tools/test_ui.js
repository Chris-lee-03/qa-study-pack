/* 端到端点一遍界面：node tools/test_ui.js <index.html 的 file:// 地址>
 * 需要先起带调试端口的 Chrome（和 shot.js 一样）。
 */
'use strict';

const PORT = process.env.CDP_PORT || 9222;
const BASE = process.argv[2];

const SCRIPT = `(() => {
  const out = {};
  const store = () => JSON.parse(localStorage.getItem('studyPack.v1') || '{}');
  const day = () => { const s = store(); return (s.days && s.days[Object.keys(s.days).sort().pop()]) || {}; };

  // 1. 开始计时
  document.querySelector('[data-timer="code"]').click();
  out.timerbarShown = document.getElementById('timerbar').classList.contains('show');
  out.timerText = (document.querySelector('.tb-time') || {}).textContent || '';

  // 2. 打卡回合①
  document.querySelector('[data-round="code"]').click();
  out.roundCodeDone = !!(day().rounds || {}).code;

  // 3. 状态差开关
  const bad = document.getElementById('badday');
  bad.checked = true;
  bad.dispatchEvent(new Event('change', { bubbles: true }));
  out.badDay = !!day().badDay;

  // 4. 切到计划页，打开第一个知识点的详情
  [...document.querySelectorAll('.tab')].find((b) => b.textContent.includes('计划')).click();
  const row = document.querySelector('[data-kp="s1:0"]');
  out.kpRowExists = !!row;
  row.click();
  out.kpSheetOpened = !!document.querySelector('.sheet') && document.body.textContent.includes('Java 基础语法');
  out.quizRendered = document.querySelectorAll('#kp-quiz .q').length;

  // 5. 第一条视频小节拉到 50% → 视频不计分，知识点还是 0%
  const slider = document.querySelector('[data-respct="0"]');
  out.resBlocks = document.querySelectorAll('[data-respct]').length;
  slider.value = 50;
  slider.dispatchEvent(new Event('change', { bubbles: true }));
  out.videoSaved = (store().stages.s1.items[0].res['0'] || {}).pct === 50;
  out.afterVideo = itemProgress(store().stages.s1.items[0], CURRICULUM['s1:0']).pct;

  // 6. 把测试题全部选对 → 测试占 20%
  const quiz = CURRICULUM['s1:0'].quiz;
  quiz.forEach((item, qi) => {
    const el2 = document.querySelector('input[name="kp-q' + qi + '"][value="' + item.a + '"]');
    el2.checked = true;
  });
  document.getElementById('kp-submit').click();
  out.quizBest = store().stages.s1.items[0].quiz.best;
  out.quizTotal = quiz.length;
  out.scoreShown = document.body.textContent.includes('得分 ' + quiz.length + '/' + quiz.length);
  out.afterQuiz = itemProgress(store().stages.s1.items[0], CURRICULUM['s1:0']).pct;

  // 7. 实操勾上 → 80%，但没勾复述还不算过线
  const practice = document.getElementById('kp-practice');
  practice.checked = true;
  practice.dispatchEvent(new Event('change', { bubbles: true }));
  out.practiceSaved = store().stages.s1.items[0].practice.done === true;
  out.afterPractice = itemProgress(store().stages.s1.items[0], CURRICULUM['s1:0']).pct;
  out.doneBeforeRecall = itemProgress(store().stages.s1.items[0], CURRICULUM['s1:0']).done;

  // 7b. 勾上「不看资料，我能独立做出来」→ 100%，算过线
  const recall = document.getElementById('kp-recall');
  recall.checked = true;
  recall.dispatchEvent(new Event('change', { bubbles: true }));
  out.recallSaved = store().stages.s1.items[0].recall === true;
  out.afterRecall = itemProgress(store().stages.s1.items[0], CURRICULUM['s1:0']).pct;
  out.doneAfterRecall = itemProgress(store().stages.s1.items[0], CURRICULUM['s1:0']).done;
  out.stagePct = stageProgress(PLAN.stages[0], store().stages.s1, curMapFn()).pct;

  // 8. 关掉弹层，看那一行有没有显示 100%
  document.querySelector('.sheet-mask [data-close]').click();
  out.rowShowsPct = document.querySelector('[data-kp="s1:0"]').textContent.includes('100%');

  // 9. 复盘：打开弹层 → 选「顺利」→ 保存
  [...document.querySelectorAll('.tab')].find((b) => b.textContent.includes('复盘')).click();
  document.getElementById('new-review').click();
  out.sheetOpened = !!document.querySelector('.sheet');
  const seg = document.querySelector('.seg[data-key="q1"]');
  seg.querySelectorAll('.seg-btn')[2].click();
  document.querySelector('.sheet-foot .btn').click();
  out.reviewSaved = (store().reviews || []).length === 1;

  // 10. 投递：加一条
  [...document.querySelectorAll('.tab')].find((b) => b.textContent.includes('投递')).click();
  document.getElementById('add-app').click();
  document.getElementById('f-company').value = '测试公司';
  document.querySelector('.sheet-foot .btn').click();
  out.appAdded = (store().apps || []).length === 1;
  out.appRowShown = document.body.textContent.includes('测试公司');

  // 11. 题库：随机抽 10 题 → 答一题 → 进下一题
  [...document.querySelectorAll('.tab')].find((b) => b.textContent.includes('题库')).click();
  out.bankTabOpened = document.body.textContent.includes('题库');
  document.getElementById('bank-random').click();
  out.bankOptions = document.querySelectorAll('.bank-opts .opt').length;
  document.querySelector('.bank-opts .opt').click();
  out.bankRevealed = !!document.querySelector('.bank-opts .opt.on-right') || !!document.querySelector('.bank-opts .opt.on-wrong');
  out.bankRecorded = Object.keys(store().bank || {}).length >= 5;
  document.getElementById('bank-next').click();
  out.bankAdvanced = document.body.textContent.includes('第 2/10 题');

  // 12. 其他
  out.icsLen = buildIcs(todayKey(), '20:00', 90, '学习回合').length;
  out.docWidthEqualsViewport = document.documentElement.scrollWidth === document.documentElement.clientWidth;
  return JSON.stringify(out);
})()`;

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
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await send('Page.navigate', { url: BASE });
  await new Promise((r) => setTimeout(r, 1200));
  await send('Runtime.evaluate', { expression: 'localStorage.clear()' });
  await send('Page.navigate', { url: BASE });
  await new Promise((r) => setTimeout(r, 1200));

  const res = await send('Runtime.evaluate', { expression: SCRIPT, returnByValue: true, awaitPromise: false });
  if (res.exceptionDetails) {
    console.error('页面里抛异常：', JSON.stringify(res.exceptionDetails.exception || res.exceptionDetails));
    process.exit(1);
  }
  const got = JSON.parse(res.result.value);

  const expect = {
    timerbarShown: true, timerText: '40:00', roundCodeDone: true, badDay: true,
    kpRowExists: true, kpSheetOpened: true, quizRendered: 5, resBlocks: 1,
    videoSaved: true, afterVideo: 0, quizBest: 5, quizTotal: 5, scoreShown: true, afterQuiz: 20,
    practiceSaved: true, afterPractice: 80, doneBeforeRecall: false,
    recallSaved: true, afterRecall: 100, doneAfterRecall: true, stagePct: 11, rowShowsPct: true,
    sheetOpened: true, reviewSaved: true, appAdded: true, appRowShown: true,
    docWidthEqualsViewport: true,
    bankTabOpened: true, bankOptions: 4, bankRevealed: true, bankRecorded: true, bankAdvanced: true,
  };
  let fail = 0;
  Object.keys(expect).forEach((k) => {
    const ok = got[k] === expect[k];
    if (!ok) fail += 1;
    console.log((ok ? '  ok  ' : 'FAIL  ') + k + ' = ' + JSON.stringify(got[k]) + (ok ? '' : '（期望 ' + JSON.stringify(expect[k]) + '）'));
  });
  console.log('  额外：ics 长度 ' + got.icsLen);
  console.log(fail === 0 ? '界面测试全部通过' : fail + ' 项失败');
  ws.close();
  process.exit(fail === 0 ? 0 : 1);
}

main().catch((e) => { console.error('失败：', e.message); process.exit(1); });
