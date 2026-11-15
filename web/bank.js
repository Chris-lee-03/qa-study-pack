/* 题库：随机练、只做错题、按知识点复习（依赖 app.js 的 state/save/render/toast） */
'use strict';

let bankUI = { mode: null, key: null, queue: [], pos: 0, picked: null, revealed: false, right: 0, wrong: 0, done: false };

function bankStart(mode, key, count) {
  bankUI = { mode: mode, key: key || null, queue: pickQuestions(state, CURRICULUM, mode, key, count), pos: 0, picked: null, revealed: false, right: 0, wrong: 0, done: false };
  if (!bankUI.queue.length) {
    toast(mode === 'wrong' ? '错题本是空的，先去做几道' : '这个知识点还没有题');
    bankUI.done = true;
  }
  render();
}

function bankAnswer(choice) {
  const item = bankUI.queue[bankUI.pos];
  if (!item || bankUI.revealed) return;
  bankUI.picked = choice;
  bankUI.revealed = true;
  const correct = choice === item.q.a;
  if (correct) bankUI.right += 1; else bankUI.wrong += 1;
  markAnswer(state, item.id, correct);
  save();
  render();
}

function bankNext() {
  bankUI.pos += 1;
  bankUI.picked = null;
  bankUI.revealed = false;
  if (bankUI.pos >= bankUI.queue.length) bankUI.done = true;
  render();
}

function renderBank() {
  const box = el('<section class="stack"></section>');
  const st = bankStats(state, CURRICULUM);

  box.appendChild(el(`<div class="card">
    <div class="card-title">题库 ${st.total} 题</div>
    <div class="bar"><i style="width:${st.total ? Math.round((st.seen / st.total) * 100) : 0}%"></i></div>
    <div class="card-sub">做过 ${st.seen} 题 · 累计答题 ${st.right + st.wrong} 次 · 正确率 ${st.acc}% · 错题本 ${st.wrongIds.length} 题</div>
  </div>`));

  if (!bankUI.queue.length || bankUI.done) {
    const done = bankUI.queue.length && bankUI.done;
    box.appendChild(el(`<div class="card">
      <div class="card-title">${done ? '这一轮结束：对 ' + bankUI.right + ' 题，错 ' + bankUI.wrong + ' 题' : '选一种练法'}</div>
      <button class="btn" id="bank-random">随机抽 10 题</button>
      <button class="btn ghost" id="bank-wrong">只做错题（${st.wrongIds.length} 题）</button>
      <label class="field"><span>按知识点</span>
        <select id="bank-key">
          <option value="">选一个知识点…</option>
          ${Object.keys(CURRICULUM).map((k) => {
            const item = CURRICULUM[k];
            if (!item.quiz || !item.quiz.length) return '';
            return `<option value="${k}">${item.title}（${item.quiz.length} 题）</option>`;
          }).join('')}
        </select>
      </label>
      <div class="card-sub">做错的题会自动进错题本，做对了就从错题本移出去。</div>
    </div>`));
    return box;
  }

  const item = bankUI.queue[bankUI.pos];
  const q = item.q;
  const card = el(`<div class="card">
    <div class="row-between">
      <div class="card-sub">第 ${bankUI.pos + 1}/${bankUI.queue.length} 题 · 对 ${bankUI.right} 错 ${bankUI.wrong}</div>
      <button class="btn tiny ghost" id="bank-exit">退出</button>
    </div>
    <div class="card-sub">${item.title}</div>
    <div class="q-title">${q.q}</div>
    <div class="bank-opts"></div>
    <div id="bank-why"></div>
  </div>`);
  const opts = card.querySelector('.bank-opts');
  q.o.forEach((o, i) => {
    const cls = bankUI.revealed
      ? (i === q.a ? 'opt on-right' : (i === bankUI.picked ? 'opt on-wrong' : 'opt'))
      : 'opt';
    const b = el(`<button class="${cls}" data-opt="${i}"><span>${String.fromCharCode(65 + i)}. ${o}</span></button>`);
    if (!bankUI.revealed) b.addEventListener('click', () => bankAnswer(i));
    opts.appendChild(b);
  });
  if (bankUI.revealed) {
    const ok = bankUI.picked === q.a;
    card.querySelector('#bank-why').appendChild(el(`<div class="why">${ok ? '✓ 对了。' : '✗ 正确答案是 ' + String.fromCharCode(65 + q.a) + '。'}${q.why}</div>`));
    const next = el(`<button class="btn" id="bank-next">${bankUI.pos + 1 >= bankUI.queue.length ? '看本轮结果' : '下一题'}</button>`);
    next.addEventListener('click', bankNext);
    card.appendChild(next);
  }
  box.appendChild(card);
  return box;
}

document.addEventListener('click', (ev) => {
  const t = ev.target;
  if (t.id === 'bank-random') { bankStart('random', null, 10); return; }
  if (t.id === 'bank-wrong') { bankStart('wrong', null, 0); return; }
  if (t.id === 'bank-exit') { bankUI = { mode: null, key: null, queue: [], pos: 0, picked: null, revealed: false, right: 0, wrong: 0, done: false }; render(); return; }
});

document.addEventListener('change', (ev) => {
  if (ev.target.id === 'bank-key' && ev.target.value) bankStart('key', ev.target.value, 0);
});
