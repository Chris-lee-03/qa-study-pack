/* 知识点详情：小节资源（各自进度）+ 测试 + 实操（依赖 app.js 里的 state/save/render/openSheet/toast） */
'use strict';

function curFor(sid, idx) { return (typeof CURRICULUM !== 'undefined' && CURRICULUM[sid + ':' + idx]) || null; }
function curMapFn() { return (key) => (typeof CURRICULUM !== 'undefined' ? CURRICULUM[key] : null); }
function itemRec(sid, idx) {
  const st = state.stages[sid];
  st.items[idx] = normalizeItem(st.items[idx], curFor(sid, idx));
  return st.items[idx];
}

const RES_TAG_CLASS = { 必看: 'must', 跳过: 'skip', 查阅: 'ref', 练习: 'drill', 参考: 'ref', 必做: 'must' };
const RES_KIND_LABEL = { video: '视频', doc: '文档', practice: '动手', skip: '不看' };

/* 计划页里的一行 */
function kpRow(sid, idx, stage, rec) {
  const cur = curFor(sid, idx);
  const pr = itemProgress(rec, cur);
  const dots = pr.parts.map((p) => `<span class="dot ${p.pct >= 100 ? 'full' : p.pct > 0 ? 'half' : ''}">${p.label} ${p.pct}%</span>`).join('');
  const resCount = ((cur && cur.res) || []).length;
  const row = el(`<button class="kp" data-kp="${sid}:${idx}">
    <div class="kp-main">
      <div class="kp-title">${idx + 1}. ${cur && cur.title ? cur.title : stage.items[idx]}</div>
      <div class="kp-sub">${resCount ? resCount + ' 条资源 · ' : ''}${stage.items[idx]}</div>
      <div class="bar tiny"><i style="width:${pr.pct}%"></i></div>
      <div class="kp-dots">${dots || '<span class="dot">还没配内容</span>'}<span class="kp-pct">${pr.pct}%</span></div>
    </div>
    <div class="chev">›</div>
  </button>`);
  return row;
}

/* 一条资源 */
function resBlock(sid, idx, rec, r, i, totals) {
  const tag = `<span class="tag ${RES_TAG_CLASS[r.tag] || 'ref'}">${r.tag || RES_KIND_LABEL[r.k]}</span>`;
  if (r.k === 'video') {
    const p = (rec.res[String(i)] || {}).pct || 0;
    const link = resLink(r);
    const watching = watch && watch.key === sid + ':' + idx && watch.ri === i;
    return `<div class="res" data-resblock="${i}">
      <div class="res-head">${tag}<b>${r.name}</b></div>
      ${r.note ? `<div class="card-sub">${r.note}</div>` : ''}
      ${r.start ? `<div class="card-sub">从哪集开始看：${r.start}</div>` : ''}
      <div class="card-sub">${r.est ? '约 ' + r.est + ' 分钟 · ' : ''}${r.bv ? 'BV ' + r.bv : r.url ? '外链文档' : '搜索结果页'}</div>
      <div class="row-between">
        <button class="btn small ghost" data-resopen="${i}">${r.bv ? '在 B 站打开' : '打开'}</button>
        ${r.bv ? `<button class="btn small ghost" data-resembed="${i}">应用内播放</button>` : ''}
      </div>
      <div class="slider-row">
        <input type="range" data-respct="${i}" min="0" max="100" step="5" value="${p}">
        <span class="slider-val" data-resval="${i}">${p}%</span>
      </div>
      <div class="row-between">
        <button class="btn small ${watching ? '' : 'ghost'}" data-reswatch="${i}">${watching ? '计时中，点这里结算' : '去看（开始计时）'}</button>
        <button class="btn small ghost" data-resdone="${i}">看完了</button>
      </div>
      <div class="embed-holder"></div>
    </div>`;
  }
  if (r.k === 'skip') {
    return `<div class="res"><div class="res-head">${tag}<b>${r.name}</b></div></div>`;
  }
  const link = resLink(r);
  return `<div class="res">
    <div class="res-head">${tag}<b>${r.name}</b></div>
    ${r.est ? `<div class="card-sub">约 ${r.est} 分钟</div>` : ''}
    ${link ? `<button class="btn small ghost" data-resopen="${i}">打开</button>` : ''}
  </div>`;
}

/* 详情弹层 */
function openKpSheet(sid, idx) {
  const cur = curFor(sid, idx);
  const stage = PLAN.stages.find((s) => s.id === sid);
  const rec = itemRec(sid, idx);
  const old = document.querySelector('.sheet-mask');
  if (old) old.remove();

  const body = el('<div class="stack"></div>');

  body.appendChild(el(`<div class="card">
    <div class="card-title">${cur && cur.title ? cur.title : stage.items[idx]}</div>
    <div class="card-sub">${stage.items[idx]}</div>
    <div class="card-sub">阶段 ${stage.no} · ${stage.weeks ? '计划不超过 ' + stage.weeks + ' 周' : '按时间线三段走'}</div>
  </div>`));

  /* ---- ① 资源，按小节分开 ---- */
  const res = (cur && cur.res) || [];
  const vids = videoRes(cur);
  const vp = videoPct(rec, cur);
  const resCard = el(`<div class="card">
    <div class="row-between">
      <div class="card-title">① 资源（${res.length} 条）</div>
      <div class="card-sub">${vids.length ? '视频整体 ' + vp + '%' : ''}</div>
    </div>
    ${vids.length > 1 ? `<div class="card-sub">下面每一条视频各记各的进度，只作参考，不计分</div>` : ''}
    ${res.map((r, i) => resBlock(sid, idx, rec, r, i)).join('')}
  </div>`);
  body.appendChild(resCard);

  /* ---- ② 测试 / 清单 ---- */
  if (cur && cur.quiz && cur.quiz.length) {
    const total = cur.quiz.length;
    const best = rec.quiz.best;
    const quizCard = el(`<div class="card">
      <div class="row-between">
        <div class="card-title">② 知识点测试（${total} 题）</div>
        <div class="card-sub">${best == null ? '还没做过' : '最好成绩 ' + best + '/' + total + '（做过 ' + rec.quiz.tries + ' 次）'}</div>
      </div>
      <div class="quiz" id="kp-quiz"></div>
      <button class="btn" id="kp-submit">提交答案</button>
      <div id="kp-quiz-result"></div>
    </div>`);
    const box = quizCard.querySelector('#kp-quiz');
    cur.quiz.forEach((item, qi) => {
      box.appendChild(el(`<div class="q" data-q="${qi}">
        <div class="q-title">${qi + 1}. ${item.q}</div>
        ${item.o.map((op, oi) => `<label class="opt"><input type="radio" name="kp-q${qi}" value="${oi}"><span>${String.fromCharCode(65 + oi)}. ${op}</span></label>`).join('')}
      </div>`));
    });
    body.appendChild(quizCard);
  } else if (cur && cur.check && cur.check.length) {
    const card = el(`<div class="card">
      <div class="card-title">② 检查清单（能勾满就算过）</div>
      <div class="kp-checks"></div>
    </div>`);
    const wrap = card.querySelector('.kp-checks');
    cur.check.forEach((c, ci) => {
      wrap.appendChild(el(`<label class="check"><input type="checkbox" data-kpcheck="${ci}" ${rec.check[ci] ? 'checked' : ''}><span>${c}</span></label>`));
    });
    body.appendChild(card);
  }

  /* ---- ③ 实操 ---- */
  if (cur && cur.practice) {
    const card = el(`<div class="card">
      <div class="card-title">③ 实操</div>
      <div class="mini-text"><b>任务：</b>${cur.practice.task}</div>
      <div class="mini-title">验收标准</div>
      ${cur.practice.accept.map((a) => '<div class="mini-text">· ' + a + '</div>').join('')}
      <label class="check"><input type="checkbox" id="kp-practice" ${rec.practice.done ? 'checked' : ''}><span>我做完了，而且能对着验收标准讲清楚</span></label>
      <textarea id="kp-note" rows="2" placeholder="一句话记录：做了什么、结果怎么样（写进简历要用的）">${rec.practice.note || ''}</textarea>
    </div>`);
    body.appendChild(card);
  }

  const prog = itemProgress(rec, cur);
  body.appendChild(el(`<div class="card">
    <div class="row-between">
      <div class="card-title">这个知识点的进度：${prog.pct}%${cur && cur.milestone ? '（里程碑，不计分）' : ''}</div>
      <label class="switch"><input type="checkbox" id="kp-manual" ${rec.manual ? 'checked' : ''}><span>直接算过</span></label>
    </div>
    <div class="card-sub">${cur && cur.milestone ? '里程碑，不计分：实操做完就算完成。' : '实操 60% + 测试 20% + 复述 20%，视频只作参考、不计分。分数到 80% 并且勾了下面这句，才算这个知识点过了。'}</div>
    ${cur && cur.milestone ? '' : `<label class="check"><input type="checkbox" id="kp-recall" ${rec.recall ? 'checked' : ''}><span>不看资料，我能独立做出来</span></label>`}
  </div>`));

  openSheet(cur && cur.title ? cur.title : stage.items[idx], body, [
    { label: '完成', primary: true, onClick: (close) => { close(); render(); } },
  ]);

  const $ = (id) => document.getElementById(id);
  const rerender = () => openKpSheet(sid, idx);

  /* 资源按钮 */
  res.forEach((r, i) => {
    const openBtn = resCard.querySelector(`[data-resopen="${i}"]`);
    if (openBtn) {
      openBtn.addEventListener('click', () => {
        const link = resLink(r);
        if (link) window.open(link, '_blank', 'noopener');
        else toast('这条没有链接');
      });
    }
    const embedBtn = resCard.querySelector(`[data-resembed="${i}"]`);
    if (embedBtn) {
      embedBtn.addEventListener('click', () => {
        const holder = embedBtn.closest('.res').querySelector('.embed-holder');
        holder.innerHTML = `<iframe class="bili" src="${biliPlayerUrl(r.bv)}" allowfullscreen scrolling="no" frameborder="0"></iframe>
          <div class="card-sub">B 站播放器跨域，我读不到播放进度；看完回来拉一下上面的滑块，或者用「去看（开始计时）」结算。</div>`;
        embedBtn.disabled = true;
      });
    }
    const pct = resCard.querySelector(`[data-respct="${i}"]`);
    if (pct) {
      pct.addEventListener('input', (ev) => {
        const val = resCard.querySelector(`[data-resval="${i}"]`);
        if (val) val.textContent = ev.target.value + '%';
      });
      pct.addEventListener('change', (ev) => {
        rec.res[String(i)] = { pct: Number(ev.target.value), at: todayKey() };
        save();
        toast('这条记下了：' + ev.target.value + '%');
        rerender();
      });
    }
    const doneBtn = resCard.querySelector(`[data-resdone="${i}"]`);
    if (doneBtn) {
      doneBtn.addEventListener('click', () => {
        rec.res[String(i)] = { pct: 100, at: todayKey() };
        if (watch && watch.key === sid + ':' + idx && watch.ri === i) watch = null;
        save();
        toast('这条算看完了');
        rerender();
      });
    }
    const watchBtn = resCard.querySelector(`[data-reswatch="${i}"]`);
    if (watchBtn) {
      watchBtn.addEventListener('click', () => {
        const key = sid + ':' + idx;
        if (watch && watch.key === key && watch.ri === i) {
          const minutes = Math.round((Date.now() - watch.at) / 60000);
          const guess = pctFromMinutes(minutes, r.est);
          const before = (rec.res[String(i)] || {}).pct || 0;
          watch = null;
          if (guess > before) rec.res[String(i)] = { pct: guess, at: todayKey() };
          save();
          toast('看了约 ' + minutes + ' 分钟，粗算 ' + guess + '%，不对就自己拉滑块');
          rerender();
          return;
        }
        watch = { key: key, ri: i, at: Date.now() };
        const link = resLink(r);
        if (link) window.open(link, '_blank', 'noopener');
        rerender();
      });
    }
  });

  /* 测试 */
  if ($('kp-submit')) {
    $('kp-submit').addEventListener('click', () => {
      const answers = cur.quiz.map((_, qi) => {
        const picked = document.querySelector(`input[name="kp-q${qi}"]:checked`);
        return picked ? Number(picked.value) : null;
      });
      if (answers.some((a) => a === null)) { toast('还有题没选'); return; }
      let score = 0;
      cur.quiz.forEach((item, qi) => {
        const box = document.querySelector(`.q[data-q="${qi}"]`);
        const ok = answers[qi] === item.a;
        if (ok) score += 1;
        box.classList.add(ok ? 'right' : 'wrong');
        box.appendChild(el(`<div class="why">${ok ? '✓ 对了。' : '✗ 正确答案是 ' + String.fromCharCode(65 + item.a) + '。'}${item.why}</div>`));
        markAnswer(state, sid + ':' + idx + '#' + qi, ok);
      });
      rec.quiz.tries += 1;
      if (rec.quiz.best == null || score > rec.quiz.best) rec.quiz.best = score;
      save();
      $('kp-quiz-result').innerHTML = `<div class="card-title">得分 ${score}/${cur.quiz.length}${score === cur.quiz.length ? '，这个知识点可以过了' : '，把错的看一遍再来（已记进错题本）'}</div>`;
      $('kp-submit').disabled = true;
      toast('得分 ' + score + '/' + cur.quiz.length);
      render();
    });
  }

  document.querySelectorAll('[data-kpcheck]').forEach((box) => {
    box.addEventListener('change', () => {
      rec.check[Number(box.dataset.kpcheck)] = box.checked;
      save();
      render();
      toast('清单 ' + rec.check.filter(Boolean).length + '/' + cur.check.length);
    });
  });
  if ($('kp-practice')) {
    $('kp-practice').addEventListener('change', (ev) => { rec.practice.done = ev.target.checked; save(); render(); });
  }
  if ($('kp-note')) {
    $('kp-note').addEventListener('input', (ev) => { rec.practice.note = ev.target.value; save(); });
  }
  $('kp-manual').addEventListener('change', (ev) => {
    rec.manual = ev.target.checked;
    save();
    render();
    rerender();
  });
  if ($('kp-recall')) {
    $('kp-recall').addEventListener('change', (ev) => {
      rec.recall = ev.target.checked;
      save();
      render();
      rerender();
    });
  }
}

/* 今日页顶部的「继续学」 */
function nextKp() {
  for (const s of PLAN.stages) {
    const st = state.stages[s.id] || { items: [] };
    for (let i = 0; i < s.items.length; i += 1) {
      const cur = curFor(s.id, i);
      const pr = itemProgress(st.items[i], cur);
      if (!pr.scored) continue; // 里程碑不拦路
      if (!pr.done) {
        return { sid: s.id, idx: i, item: s.items[i], cur: cur, pct: pr.pct, stage: s };
      }
    }
  }
  return null;
}
