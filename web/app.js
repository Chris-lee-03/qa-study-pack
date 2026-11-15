/* 界面与交互：把 data.js 的状态渲染出来，管计时器、打卡、复盘、投递 */
'use strict';

const STORE_KEY = 'studyPack.v1';

let state = load();
let timer = { round: null, remain: 0, running: false, handle: null };
let watch = null; // 看视频的粗算计时：{key, at}
let ui = {
  tab: (new URLSearchParams(location.search).get('tab')) || localStorage.getItem('studyPack.tab') || 'today',
  openStage: (new URLSearchParams(location.search).get('stage')) || PLAN.stages[0].id,
  appFilter: '全部',
};

/* ---------------- 存取 ---------------- */

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return defaultState();
    return migrate(JSON.parse(raw));
  } catch (e) {
    console.warn('读存档失败，用默认值', e);
    return defaultState();
  }
}

function save() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (e) {
    toast('存不进去了，去「设置」里导出一份备份');
  }
}

function today() { return todayKey(); }

function day(create) {
  const k = today();
  if (!state.days[k] && create) state.days[k] = emptyDay();
  return state.days[k] || emptyDay();
}

/* ---------------- 小组件 ---------------- */

function el(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

function toast(msg, ms) {
  const box = document.getElementById('toast');
  box.textContent = msg;
  box.classList.add('show');
  clearTimeout(box._h);
  box._h = setTimeout(() => box.classList.remove('show'), ms || 2200);
}

function beep() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = 880;
    g.gain.value = 0.15;
    o.connect(g).connect(ctx.destination);
    o.start();
    setTimeout(() => { o.stop(); ctx.close(); }, 450);
  } catch (e) { /* 静音就算了 */ }
}

function vibrate(pattern) {
  if (navigator.vibrate) navigator.vibrate(pattern);
}

/* ---------------- 渲染 ---------------- */

const TABS = [
  { id: 'today', label: '今日', icon: '▶' },
  { id: 'plan', label: '计划', icon: '☰' },
  { id: 'bank', label: '题库', icon: '✎' },
  { id: 'review', label: '复盘', icon: '✓' },
  { id: 'jobs', label: '投递', icon: '➤' },
  { id: 'more', label: '设置', icon: '⚙' },
];

function render() {
  const app = document.getElementById('app');
  app.innerHTML = '';
  app.appendChild(renderHeader());
  const view = el('<main class="view"></main>');
  if (ui.tab === 'today') view.appendChild(renderToday());
  if (ui.tab === 'plan') view.appendChild(renderPlan());
  if (ui.tab === 'bank') view.appendChild(renderBank());
  if (ui.tab === 'review') view.appendChild(renderReview());
  if (ui.tab === 'jobs') view.appendChild(renderJobs());
  if (ui.tab === 'more') view.appendChild(renderMore());
  if (!navigator.onLine) {
    view.insertBefore(el('<div class="card alert"><div class="card-sub">现在是离线状态：打卡、做题、记笔记照常能用，数据本来就在这台设备上。</div></div>'), view.firstChild);
  }
  app.appendChild(view);
  app.appendChild(renderTabbar());
  if (ui.tab === 'more') paintOffline();
}

function renderHeader() {
  const streak = calcStreak(state.days);
  const start = PLAN.milestones.find((m) => m.kind === 'hard');
  const d = daysUntil(start.date);
  const head = el(`<header class="head">
    <div class="head-top">
      <div>
        <div class="head-title">${PLAN.title}</div>
        <div class="head-sub">${PLAN.goal}</div>
      </div>
      <div class="streak" title="连续完成天数">
        <div class="streak-num">${streak}</div>
        <div class="streak-label">天连击</div>
      </div>
    </div>
    <div class="countdown">
      <span class="cd-label">${start.label}</span>
      <span class="cd-num">${d > 0 ? d : 0}</span>
      <span class="cd-unit">天</span>
    </div>
  </header>`);
  return head;
}

/* ---- 今日 ---- */

function renderToday() {
  const box = el('<section class="stack"></section>');
  const d = day(true);
  const st = weekStats(state.days);
  const p = overallProgress(state, curMapFn());

  // 继续学：第一个还没过的知识点
  const nk = nextKp();
  if (nk) {
    box.appendChild(el(`<div class="card next">
      <div class="card-title">接着学这个</div>
      <div class="card-sub">阶段 ${nk.stage.no} · ${nk.cur && nk.cur.title ? nk.cur.title : nk.item}（现在 ${nk.pct}%）</div>
      <button class="btn" id="goto-kp" data-sid="${nk.sid}" data-idx="${nk.idx}">打开：看视频 / 做测试 / 做实操</button>
    </div>`));
  }

  box.appendChild(el(`<div class="card">
    <div class="row-between">
      <div>
        <div class="card-title">${fmtCN(today())} · 第 ${Math.max(1, daysBetween(state.startDate, today()) + 1)} 天</div>
        <div class="card-sub">本周完成 ${st.done}/7 天 · 本周 ${st.minutes} 分钟 · 知识点平均完成度 ${p.pct}%（共 ${p.total} 个）</div>
      </div>
      <label class="switch">
        <input type="checkbox" id="badday" ${d.badDay ? 'checked' : ''}>
        <span>状态差</span>
      </label>
    </div>
    <div class="hint">${d.badDay ? PLAN.daily.badDayRule : PLAN.rules[0]}</div>
  </div>`));

  PLAN.daily.rounds.forEach((r, i) => {
    const done = !!d.rounds[r.id];
    const minutes = done && d.secs && d.secs[r.id] ? Math.round(d.secs[r.id] / 60) : 0;
    const card = el(`<div class="card round ${done ? 'done' : ''}">
      <div class="round-head">
        <button class="tick" data-round="${r.id}">${done ? '✓' : ''}</button>
        <div class="round-body">
          <div class="round-label">${r.label}</div>
          <div class="round-hint">${r.hint}</div>
          <div class="round-meta">计划 ${r.minutes} 分钟${minutes ? ' · 实际 ' + minutes + ' 分钟' : ''}</div>
          ${r.tasks ? `<div class="mini-block"><div class="mini-title">第一周 5 件小事</div>${r.tasks.map((t) => '<div class="mini-text">· ' + t + '</div>').join('')}</div>` : ''}
        </div>
      </div>
      <div class="round-actions">
        <button class="btn small" data-timer="${r.id}" data-min="${r.minutes}">${timer.round === r.id && timer.running ? '暂停' : '开始计时'}</button>
        <button class="btn small ghost" data-timer="${r.id}" data-min="${d.badDay ? PLAN.daily.badDayMinutes : Math.max(5, Math.round(r.minutes / 2))}">${d.badDay ? '只做 ' + PLAN.daily.badDayMinutes + ' 分钟' : '半程 ' + Math.max(5, Math.round(r.minutes / 2)) + ' 分钟'}</button>
      </div>
    </div>`);
    box.appendChild(card);
  });

  box.appendChild(el(`<div class="card">
    <div class="card-title">今天记一句</div>
    <textarea id="note" rows="3" placeholder="学到哪了、卡在哪、明天先做什么">${d.note || ''}</textarea>
  </div>`));

  if (reviewDue(state)) {
    box.appendChild(el(`<div class="card alert">
      <div class="card-title">该复盘了（每周一次）</div>
      <div class="card-sub">计划复盘日：${fmtCN(nextReviewDate(state))}</div>
      <button class="btn" id="goto-review">现在去复盘</button>
    </div>`));
  }
  return box;
}

/* ---- 计划 ---- */

function renderPlan() {
  const box = el('<section class="stack"></section>');
  const p = overallProgress(state, curMapFn());
  box.appendChild(el(`<div class="card">
    <div class="card-title">总进度 ${p.pct}%</div>
    <div class="bar"><i style="width:${p.pct}%"></i></div>
    <div class="card-sub">40 个知识点（39 个计分 + 1 个里程碑）的平均完成度（实操 60% + 测试 20% + 复述 20%，视频不计分）</div>
  </div>`));

  if (PLAN.phases) {
    let phHtml = '<div class="card"><div class="card-title">时间线（三段）</div>';
    PLAN.phases.forEach((ph) => {
      phHtml += `<div class="mini-block"><div class="mini-title">${ph.title}</div><div class="card-sub">${ph.range} · ${ph.goal}</div>`;
      (ph.weeks || []).forEach((w) => { phHtml += `<div class="mini-text">第 ${w.week} 周 ${w.range}：${w.items}</div>`; });
      (ph.items || []).forEach((x) => { phHtml += `<div class="mini-text">· ${x}</div>`; });
      phHtml += '</div>';
    });
    phHtml += '</div>';
    box.appendChild(el(phHtml));
  }

  PLAN.stages.forEach((s) => {
    const saved = state.stages[s.id] || { items: [] };
    const pr = stageProgress(s, saved, curMapFn());
    const open = ui.openStage === s.id;
    const card = el(`<div class="card stage ${open ? 'open' : ''}">
      <button class="stage-head" data-stage="${s.id}">
        <div class="stage-no">${s.no}</div>
        <div class="stage-main">
          <div class="stage-name">${s.name}</div>
          <div class="bar small"><i style="width:${pr.pct}%"></i></div>
          <div class="card-sub">${pr.done}/${pr.items} 个知识点过了 · 进度 ${pr.pct}% · ${s.weeks ? '计划不超过 ' + s.weeks + ' 周' : '按上面三段走'}${pr.finished ? ' · 已完成' : ''}</div>
        </div>
        <div class="chev">${open ? '▾' : '▸'}</div>
      </button>
    </div>`);
    if (open) {
      const body = el('<div class="stage-body"></div>');
      s.items.forEach((_, i) => {
        body.appendChild(kpRow(s.id, i, s, normalizeItem(saved.items[i], curFor(s.id, i))));
      });
      body.appendChild(el(`<div class="mini-block">
        <div class="mini-title">这一阶段的产出</div>
        <div class="mini-text">${s.deliverable}</div>
        <div class="mini-title">通过标准</div>
        <div class="mini-text">${s.pass}</div>
        <div class="mini-title">现在跳过</div>
        <div class="chips">${s.skip.map((x) => '<span class="chip">' + x + '</span>').join('')}</div>
      </div>`));
      body.appendChild(el(`<button class="btn small ghost" data-finish="${s.id}">${pr.finished ? '取消「阶段完成」' : '标记阶段完成（按 80% 标准也算）'}</button>`));
      card.appendChild(body);
    }
    box.appendChild(card);
  });
  return box;
}

/* ---- 复盘 ---- */

function renderReview() {
  const box = el('<section class="stack"></section>');
  const due = reviewDue(state);
  const next = nextReviewDate(state);

  if (shouldStopLoss(state.reviews)) {
    box.appendChild(el(`<div class="card stop">
      <div class="card-title">该收缩了</div>
      <div class="card-sub">${PLAN.review.stopLoss}</div>
    </div>`));
  }

  box.appendChild(el(`<div class="card">
    <div class="card-title">每 ${PLAN.review.everyWeeks} 周一次</div>
    <div class="card-sub">${due ? '现在就该做（计划日 ' + fmtCN(next) + '）' : '下次复盘：' + fmtCN(next)}</div>
    <button class="btn" id="new-review">开始本次复盘</button>
  </div>`));

  const list = (state.reviews || []).slice().reverse();
  box.appendChild(el(`<div class="card">
    <div class="card-title">历史复盘（${list.length} 次）</div>
    ${list.length === 0 ? '<div class="card-sub">还没有记录</div>' : list.map((r, idx) => {
      const hard = ['q1', 'q2', 'q3'].filter((k) => (r.answers || {})[k] === 0).length;
      return `<div class="review-row">
        <div class="review-head"><b>${r.at}</b><span class="tag ${hard >= 2 ? 'bad' : hard === 1 ? 'mid' : 'good'}">${hard >= 2 ? '偏吃力' : hard === 1 ? '一般' : '顺利'}</span></div>
        <div class="card-sub">${PLAN.review.questions.map((q, i) => q.slice(0, 12) + '…：' + (PLAN.review.levels[(r.answers['q' + (i + 1)] ?? 1)] || '—')).join(' · ')}</div>
        ${r.note ? '<div class="card-sub">备注：' + r.note + '</div>' : ''}
      </div>`;
    }).join('')}
  </div>`));

  box.appendChild(el(`<div class="card">
    <div class="card-title">全程不学（以后工作再补）</div>
    <div class="chips">${PLAN.review.neverLearn.map((x) => '<span class="chip">' + x + '</span>').join('')}</div>
  </div>`));
  return box;
}

function openReviewSheet() {
  const answers = { q1: 1, q2: 1, q3: 1, q4: 1, q5: 1 };
  const body = el('<div class="stack"></div>');
  PLAN.review.questions.forEach((q, i) => {
    const key = 'q' + (i + 1);
    body.appendChild(el(`<div class="card">
      <div class="card-title small-title">${i + 1}. ${q}</div>
      <div class="seg" data-key="${key}">
        ${PLAN.review.levels.map((lv, li) => `<button class="seg-btn ${li === 1 ? 'on' : ''}" data-val="${li}">${lv}</button>`).join('')}
      </div>
    </div>`));
  });
  body.appendChild(el('<div class="card"><div class="card-title small-title">备注</div><textarea id="review-note" rows="3" placeholder="哪个点最卡、下周先修什么"></textarea></div>'));
  openSheet('第 ' + ((state.reviews || []).length + 1) + ' 次复盘', body, [
    { label: '保存', primary: true, onClick: (close) => {
      const note = (document.getElementById('review-note') || {}).value || '';
      state.reviews.push({ at: today(), answers: answers, note: note });
      save(); close(); render(); toast('复盘已保存');
    } },
  ]);
  body.querySelectorAll('.seg').forEach((seg) => {
    seg.addEventListener('click', (ev) => {
      const b = ev.target.closest('.seg-btn');
      if (!b) return;
      seg.querySelectorAll('.seg-btn').forEach((x) => x.classList.remove('on'));
      b.classList.add('on');
      answers[seg.dataset.key] = Number(b.dataset.val);
    });
  });
}

/* ---- 投递 ---- */

function renderJobs() {
  const box = el('<section class="stack"></section>');
  const stats = appStats(state.apps);

  box.appendChild(el(`<div class="card">
    <div class="card-title">关键节点</div>
    ${PLAN.milestones.map((m) => {
      const d = daysUntil(m.date);
      return `<div class="ms ${m.kind}">
        <div class="ms-left"><b>${m.label}</b><span class="card-sub">${m.date}</span></div>
        <div class="ms-days">${d > 0 ? d + ' 天' : d === 0 ? '就是今天' : '已过 ' + (-d) + ' 天'}</div>
      </div>`;
    }).join('')}
  </div>`));

  box.appendChild(el(`<div class="card">
    <div class="card-title">求职注意</div>
    <div class="mini-text">· 学历靠项目/仓库顶：民办专升本有些公司会筛简历，多走内推，优先中小企业/外包/有测试开发团队的业务线；简历首页放 GitHub 项目 + bug 报告成果。</div>
    <div class="mini-text">· 每天 1 道 LeetCode 简单题，八股代替不了手写代码。测开面试经常要求手写简单代码（字符串、数组、集合）。</div>
    <div class="mini-text">· 选有代码量的岗位，纯手工测试的岗位以后很难转后端。面试时问：测试人员写代码占比多少、有没有自动化平台/工具团队、有没有人转过开发。</div>
    <div class="mini-text">· 转后端要有时间表，不是“等我够强了再说”：0–3 个月学业务，3–9 个月写内部工具、读业务代码、给开发提修复 PR，约 1 年内部转岗或跳槽。</div>
    <div class="mini-text">· 面试时别说“打算转后端”，说想往测试开发/质量工程方向发展。</div>
  </div>`));

  box.appendChild(el(`<div class="card">
    <div class="row-between">
      <div class="card-title">投递记录（${stats.total} 家，进行中 ${stats.active}）</div>
      <button class="btn small" id="add-app">+ 加一条</button>
    </div>
    <div class="chips">${['全部'].concat(PLAN.applications.statuses).map((s) => `<button class="chip ${ui.appFilter === s ? 'on' : ''}" data-filter="${s}">${s}${s !== '全部' && stats.by[s] ? ' ' + stats.by[s] : ''}</button>`).join('')}</div>
    <div class="mini-block">
      <div class="mini-title">分层投（每批 30-50 家）</div>
      ${PLAN.applications.layers.map((x) => '<div class="mini-text">· ' + x + '</div>').join('')}
    </div>
  </div>`));

  const list = (state.apps || []).filter((a) => ui.appFilter === '全部' || a.status === ui.appFilter)
    .slice().sort((a, b) => String(a.nextAt || '9999').localeCompare(String(b.nextAt || '9999')));
  if (list.length) {
    const wrap = el('<div class="stack"></div>');
    list.forEach((a) => {
      wrap.appendChild(el(`<div class="card app">
        <div class="row-between">
          <div>
            <div class="card-title small-title">${a.company} · ${a.role}</div>
            <div class="card-sub">${a.channel} · 投于 ${a.appliedAt || '—'}${a.nextAt ? ' · 跟进 ' + a.nextAt : ''}</div>
          </div>
          <button class="btn tiny ghost" data-del="${a.id}">删</button>
        </div>
        <div class="chips">${PLAN.applications.statuses.map((s) => `<button class="chip ${a.status === s ? 'on' : ''}" data-status="${a.id}:${s}">${s}</button>`).join('')}</div>
        ${a.note ? '<div class="card-sub">' + a.note + '</div>' : ''}
      </div>`));
    });
    box.appendChild(wrap);
  }
  return box;
}

function openAppSheet() {
  const body = el('<div class="stack"></div>');
  body.appendChild(el(`<div class="card">
    <label class="field"><span>公司</span><input id="f-company" placeholder="例如：某某科技"></label>
    <label class="field"><span>岗位</span><input id="f-role" value="接口自动化测试实习"></label>
    <label class="field"><span>渠道</span>
      <select id="f-channel">${PLAN.applications.channels.map((c) => '<option>' + c + '</option>').join('')}</select>
    </label>
    <label class="field"><span>状态</span>
      <select id="f-status">${PLAN.applications.statuses.map((c) => '<option>' + c + '</option>').join('')}</select>
    </label>
    <label class="field"><span>投递日</span><input id="f-applied" type="date" value="${today()}"></label>
    <label class="field"><span>下次跟进</span><input id="f-next" type="date" value="${addDays(today(), 3)}"></label>
    <label class="field"><span>备注</span><input id="f-note" placeholder="JD 关键词、面试问了什么"></label>
  </div>`));
  openSheet('加一条投递记录', body, [
    { label: '保存', primary: true, onClick: (close) => {
      const g = (id) => (document.getElementById(id) || {}).value || '';
      if (!g('f-company')) { toast('公司名填一下'); return; }
      state.apps.push({
        id: 'a' + Date.now(),
        company: g('f-company'), role: g('f-role'), channel: g('f-channel'), status: g('f-status'),
        appliedAt: g('f-applied'), nextAt: g('f-next'), note: g('f-note'),
      });
      save(); close(); render(); toast('记下了');
    } },
  ]);
}

/* ---- 设置 ---- */

function renderMore() {
  const box = el('<section class="stack"></section>');
  box.appendChild(el(`<div class="card">
    <div class="card-title">规矩（贴在墙上那种）</div>
    ${PLAN.rules.map((r) => '<div class="mini-text">· ' + r + '</div>').join('')}
  </div>`));

  box.appendChild(el(`<div class="card">
    <div class="card-title">每天什么时候提醒</div>
    <div class="card-sub">iPhone 上的网页版不能后台弹通知，最稳的办法是把它写进系统日历（下面那个按钮，事件是周一到周五重复 20 周）。</div>
    <label class="field"><span>时间</span><input id="s-remind" type="time" value="${state.settings.remindAt}"></label>
    <button class="btn" id="make-ics">生成日历文件（导入 iPhone 日历）</button>
    <button class="btn ghost" id="notify-perm">在电脑浏览器里允许通知</button>
  </div>`));

  box.appendChild(el(`<div class="card">
    <div class="card-title">计划起始日</div>
    <label class="field"><span>起始</span><input id="s-start" type="date" value="${state.startDate}"></label>
    <div class="card-sub">改这个会同时改复盘日和连击的起算点</div>
  </div>`));

  box.appendChild(el(`<div class="card">
    <div class="card-title">数据（只存在这台手机上）</div>
    <div class="card-sub">换手机、清理浏览器数据前，先导出一份。</div>
    <button class="btn" id="export">导出备份 JSON</button>
    <button class="btn ghost" id="import">导入备份</button>
    <input type="file" id="import-file" accept="application/json" hidden>
    <button class="btn ghost danger" id="reset">清空全部数据</button>
  </div>`));

  box.appendChild(el(`<div class="card">
    <div class="card-title">离线自检（装到主屏幕后断网能不能开）</div>
    <div class="card-sub" id="offline-body">检测中…</div>
    <button class="btn small" id="offline-refresh">重新检测</button>
    <button class="btn small ghost" id="offline-precache">下载离线包（要联网时点）</button>
    <div class="card-sub">第一次用之前，保持联网打开一次并点上面的按钮；之后断网也能用。</div>
  </div>`));

  box.appendChild(el(`<div class="card">
    <div class="card-title">关于</div>
    <div class="card-sub">接口自动化 / 测开实习学习包 · 离线可用 · 数据不上传</div>
  </div>`));
  return box;
}

/* ---------------- 离线自检 ---------------- */

async function paintOffline() {
  const box = document.getElementById('offline-body');
  if (!box) return;
  const lines = [];
  let ok = false;
  try {
    const standalone = window.navigator.standalone === true
      || (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
    const os = (navigator.userAgent.match(/OS (\d+)[_.](\d+)/) || [])[0] || '';
    lines.push('网络：' + (navigator.onLine ? '在线' : '离线'));
    lines.push('打开方式：' + (standalone ? '主屏幕图标（独立存储）' : '浏览器标签页'));
    if (os) lines.push('系统：' + os.replace('_', '.'));
    if (!('serviceWorker' in navigator)) {
      lines.push('离线服务：这台设备的浏览器不支持');
    } else {
      const regs = await navigator.serviceWorker.getRegistrations();
      const controlled = !!navigator.serviceWorker.controller;
      lines.push('离线服务：' + (regs.length ? '已注册' : '未注册') + '，本页' + (controlled ? '已被接管' : '尚未被接管'));
      const keys = await caches.keys();
      let files = 0;
      for (const k of keys) {
        const c = await caches.open(k);
        files += (await c.keys()).length;
      }
      lines.push('已缓存：' + (keys.length ? keys.join('、') : '无') + '（' + files + ' 个文件）');
      ok = controlled && files >= 12;
    }
  } catch (e) {
    lines.push('检测出错：' + e.message);
  }
  lines.push('');
  lines.push(ok ? '结论：离线可用，断网也能打开。' : '结论：还不能离线。保持联网，点下面的「下载离线包」，出现成功提示后再试一次。');
  box.innerHTML = lines.join('<br>');
}

function currentView() { return ui.tab; }

/* ---------------- 弹层 ---------------- */

function openSheet(title, bodyNode, actions) {
  const wrap = el(`<div class="sheet-mask">
    <div class="sheet">
      <div class="sheet-head"><b>${title}</b><button class="btn tiny ghost" data-close>关闭</button></div>
      <div class="sheet-body"></div>
    </div>
  </div>`);
  wrap.querySelector('.sheet-body').appendChild(bodyNode);
  const foot = el('<div class="sheet-foot"></div>');
  actions.forEach((a) => {
    const b = el(`<button class="btn ${a.primary ? '' : 'ghost'}">${a.label}</button>`);
    b.addEventListener('click', () => a.onClick(() => wrap.remove()));
    foot.appendChild(b);
  });
  wrap.querySelector('.sheet').appendChild(foot);
  wrap.addEventListener('click', (ev) => { if (ev.target === wrap) wrap.remove(); });
  wrap.querySelector('[data-close]').addEventListener('click', () => wrap.remove());
  document.body.appendChild(wrap);
}

/* 计时器：按时间戳算，Safari 切后台冻结 JS 也不会走偏 */
function startTimer(roundId, minutes) {
  if (timer.round === roundId && timer.running) { pauseTimer(); return; }
  if (timer.round === roundId && timer.remain > 0) { resumeTimer(); return; }
  timer.round = roundId;
  timer.remain = Math.round(minutes * 60);
  timer.startedAt = Date.now();
  resumeTimer();
  toast('开始 ' + minutes + ' 分钟，手机翻过去');
}

function resumeTimer() {
  timer.running = true;
  timer.endAt = Date.now() + timer.remain * 1000;
  clearInterval(timer.handle);
  timer.handle = setInterval(tickTimer, 500);
  paintTimer();
  render();
}

function pauseTimer() {
  timer.running = false;
  clearInterval(timer.handle);
  if (timer.endAt) timer.remain = Math.max(0, Math.round((timer.endAt - Date.now()) / 1000));
  timer.endAt = null;
  paintTimer();
  render();
}

function stopTimer() {
  clearInterval(timer.handle);
  timer = { round: null, remain: 0, running: false, handle: null, endAt: null, startedAt: null };
  paintTimer();
  render();
}

function tickTimer() {
  if (!timer.endAt) return;
  const left = Math.round((timer.endAt - Date.now()) / 1000);
  if (left > 0) {
    timer.remain = left;
    paintTimer();
    return;
  }
  // 计时到点
  const overdue = -left;
  const roundId = timer.round;
  const round = PLAN.daily.rounds.find((x) => x.id === roundId) || { minutes: 25 };
  clearInterval(timer.handle);
  if (overdue > 300) {
    // 离开太久了（手机锁屏、切到别的 app），不算完成，免得自欺欺人
    timer = { round: null, remain: 0, running: false, handle: null, endAt: null, startedAt: null };
    paintTimer();
    render();
    toast('计时早结束了，这次不算完成，重新开一个');
    return;
  }
  const d = day(true);
  d.rounds[roundId] = true;
  d.secs[roundId] = (d.secs[roundId] || 0) + round.minutes * 60;
  save();
  beep();
  vibrate([120, 60, 120]);
  toast('回合完成，站起来走两分钟');
  timer = { round: null, remain: 0, running: false, handle: null, endAt: null, startedAt: null };
  paintTimer();
  render();
}

/* 从后台切回来时立刻对一次表 */
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && timer.endAt) tickTimer();
});

function paintTimer() {
  const box = document.getElementById('timerbar');
  if (!box) return;
  if (!timer.round) { box.classList.remove('show'); return; }
  const m = Math.floor(timer.remain / 60);
  const s = timer.remain % 60;
  const label = (PLAN.daily.rounds.find((x) => x.id === timer.round) || {}).label || '';
  box.innerHTML = `<span class="tb-label">${label}</span>
    <span class="tb-time">${m}:${pad2(s)}</span>
    <button class="btn tiny" id="tb-toggle">${timer.running ? '暂停' : '继续'}</button>
    <button class="btn tiny ghost" id="tb-stop">结束</button>`;
  box.classList.add('show');
  document.getElementById('tb-toggle').addEventListener('click', () => (timer.running ? pauseTimer() : resumeTimer()));
  document.getElementById('tb-stop').addEventListener('click', stopTimer);
}

/* ---------------- 事件 ---------------- */

function renderTabbar() {
  const bar = el('<nav class="tabbar"></nav>');
  TABS.forEach((t) => {
    const b = el(`<button class="tab ${ui.tab === t.id ? 'on' : ''}"><span class="tab-icon">${t.icon}</span><span>${t.label}</span></button>`);
    b.addEventListener('click', () => {
      ui.tab = t.id;
      try { localStorage.setItem('studyPack.tab', t.id); } catch (e) { /* 无所谓 */ }
      window.scrollTo(0, 0);
      render();
    });
    bar.appendChild(b);
  });
  return bar;
}

document.addEventListener('click', (ev) => {
  const t = ev.target;
  const roundBtn = t.closest('[data-round]');
  if (roundBtn) {
    const id = roundBtn.dataset.round;
    const d = day(true);
    d.rounds[id] = !d.rounds[id];
    if (!d.rounds[id]) delete d.secs[id];
    save(); render();
    return;
  }
  const timerBtn = t.closest('[data-timer]');
  if (timerBtn) { startTimer(timerBtn.dataset.timer, Number(timerBtn.dataset.min)); return; }

  const stageBtn = t.closest('[data-stage]');
  if (stageBtn) { ui.openStage = ui.openStage === stageBtn.dataset.stage ? null : stageBtn.dataset.stage; render(); return; }

  const kp = t.closest('[data-kp]');
  if (kp) {
    const [sid, idx] = kp.dataset.kp.split(':');
    ui.openStage = sid;
    try { localStorage.setItem('studyPack.tab', 'plan'); } catch (e) { /* 无所谓 */ }
    openKpSheet(sid, Number(idx));
    return;
  }

  const gotoKp = t.closest('#goto-kp');
  if (gotoKp) {
    ui.openStage = gotoKp.dataset.sid;
    openKpSheet(gotoKp.dataset.sid, Number(gotoKp.dataset.idx));
    return;
  }

  const finishBtn = t.closest('[data-finish]');
  if (finishBtn) {
    const id = finishBtn.dataset.finish;
    const s = state.stages[id];
    if (!s) return;
    if (s.finishedAt) {
      cancelStageDone(state, id, curMapFn());
      save(); render(); toast('已取消完成标记');
    } else {
      markStageDone(state, id, today(), curMapFn());
      save(); render(); toast('阶段标记完成');
    }
    return;
  }

  const filter = t.closest('[data-filter]');
  if (filter) { ui.appFilter = filter.dataset.filter; render(); return; }

  const statusBtn = t.closest('[data-status]');
  if (statusBtn) {
    const [id, st] = statusBtn.dataset.status.split(':');
    const a = state.apps.find((x) => x.id === id);
    if (a) { a.status = st; save(); render(); }
    return;
  }

  const del = t.closest('[data-del]');
  if (del) {
    const id = del.dataset.del;
    const a = state.apps.find((x) => x.id === id);
    if (a && confirm('删掉「' + a.company + '」这条记录？')) {
      state.apps = state.apps.filter((x) => x.id !== id);
      save(); render();
    }
    return;
  }

  if (t.id === 'goto-review') { ui.tab = 'review'; render(); return; }
  if (t.id === 'new-review') { openReviewSheet(); return; }
  if (t.id === 'add-app') { openAppSheet(); return; }
  if (t.id === 'make-ics') {
    const ics = buildIcs(today(), state.settings.remindAt, 90, '学习回合：打开 IDE 先敲代码');
    download('学习提醒.ics', ics, 'text/calendar');
    toast('已生成，用 iPhone 打开它就能加进日历');
    return;
  }
  if (t.id === 'notify-perm' && 'Notification' in window) {
    Notification.requestPermission().then((p) => toast(p === 'granted' ? '已允许通知（网页开着时才会响）' : '没允许'));
    return;
  }
  if (t.id === 'export') {
    download('学习包备份-' + today() + '.json', JSON.stringify(state, null, 2), 'application/json');
    return;
  }
  if (t.id === 'offline-refresh') { paintOffline(); toast('重新检测中…'); return; }
  if (t.id === 'offline-precache') {
    precacheNow();
    return;
  }
  if (t.id === 'import') { document.getElementById('import-file').click(); return; }
  if (t.id === 'reset') {
    if (confirm('清空全部打卡、复盘和投递记录？这一步不能撤销。')) {
      state = defaultState(); save(); render(); toast('已清空');
    }
    return;
  }
});

document.addEventListener('change', (ev) => {
  const t = ev.target;
  if (t.id === 'badday') { day(true).badDay = t.checked; save(); render(); return; }
  if (t.id === 's-remind') { state.settings.remindAt = t.value || '20:00'; save(); toast('提醒时间已改'); return; }
  if (t.id === 's-start') { state.startDate = t.value || today(); save(); render(); return; }
  if (t.id === 'import-file' && t.files && t.files[0]) {
    const fr = new FileReader();
    fr.onload = () => {
      try {
        state = migrate(JSON.parse(String(fr.result)));
        save(); render(); toast('导入成功');
      } catch (e) { toast('这个文件读不出来'); }
    };
    fr.readAsText(t.files[0]);
    return;
  }
  const item = t.closest('[data-item]');
  if (item && item.dataset.item) {
    const [sid, idx] = item.dataset.item.split(':');
    const s = state.stages[sid];
    s.items[Number(idx)] = item.checked;
    if (!s.startedAt && item.checked) s.startedAt = today();
    save();
    render();
  }
});

document.addEventListener('input', (ev) => {
  if (ev.target.id === 'note') {
    day(true).note = ev.target.value;
    save();
  }
});

/* ---------------- 调试：?debug=1 时列出超宽元素，开发用 ---------------- */

function debugPanel() {
  const vw = document.documentElement.clientWidth;
  const lines = ['视口宽 ' + vw + ' / 文档宽 ' + document.documentElement.scrollWidth];
  document.querySelectorAll('*').forEach((n) => {
    const r = n.getBoundingClientRect();
    if (r.right > vw + 1 || r.width > vw + 1) {
      lines.push(n.tagName.toLowerCase() + '.' + (n.className || '-') + ' w=' + Math.round(r.width) + ' right=' + Math.round(r.right) + ' « ' + (n.textContent || '').slice(0, 18));
    }
  });
  const head = document.querySelector('.head');
  const streakEl = document.querySelector('.streak');
  const cdNum = document.querySelector('.cd-num');
  lines.push('--- 关键元素 ---');
  lines.push('streak: ' + (streakEl ? JSON.stringify(streakEl.getBoundingClientRect()) + ' text=' + streakEl.textContent : '不存在'));
  lines.push('cd-num: ' + (cdNum ? JSON.stringify(cdNum.getBoundingClientRect()) + ' text=' + cdNum.textContent : '不存在'));
  lines.push('calcStreak=' + calcStreak(state.days) + ' daysUntil=' + daysUntil(PLAN.milestones[1].date));
  lines.push('--- head html ---');
  lines.push(head ? head.outerHTML.replace(/\s+/g, ' ') : 'no head');
  const box = el('<pre class="debug"></pre>');
  box.textContent = lines.slice(0, 40).join('\n');
  document.body.insertBefore(box, document.body.firstChild);
}

function download(name, text, type) {
  const blob = new Blob([text], { type: type + ';charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 500);
}

/* ---------------- 离线包 / Service Worker ---------------- */

async function precacheNow() {
  if (!('serviceWorker' in navigator)) { toast('这台设备不支持离线缓存'); return; }
  if (!navigator.onLine) { toast('要联网才能下载离线包'); return; }
  toast('正在下载离线包…');
  try {
    const reg = await navigator.serviceWorker.ready;
    const target = reg.active || navigator.serviceWorker.controller;
    if (!target) { toast('离线服务还没起来，刷新一次页面再试'); return; }
    target.postMessage({ type: 'precache' });
    setTimeout(paintOffline, 4000);
  } catch (e) {
    toast('下载失败：' + e.message);
  }
}

function setupServiceWorker() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('message', (ev) => {
    const d = ev.data || {};
    if (d.type === 'precached') {
      toast('离线包已就绪：' + d.count + ' 个文件，可以断网试试');
      paintOffline();
    }
  });
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // 第一次接管不用刷新；只有"部署了新版本"才自动刷新一次
    if (!hadController) return;
    if (sessionStorage.getItem('sw-reloaded') === '1') return;
    sessionStorage.setItem('sw-reloaded', '1');
    location.reload();
  });
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

/* ---------------- 启动 ---------------- */

function boot() {
  // 计时条挂在 body 上：render() 会清空 #app，挂在里面会被一起清掉
  document.body.appendChild(el('<div id="timerbar" class="timerbar"></div>'));
  render();
  paintTimer();
  if (location.search.indexOf('debug=1') >= 0) debugPanel();
  setInterval(() => {
    const now = new Date();
    const hhmm = pad2(now.getHours()) + ':' + pad2(now.getMinutes());
    if (hhmm === state.settings.remindAt && 'Notification' in window && Notification.permission === 'granted') {
      if (sessionStorage.getItem('notified-' + today()) !== '1') {
        sessionStorage.setItem('notified-' + today(), '1');
        new Notification('学习回合', { body: '打开 IDE，回合①先动手写 40 分钟代码' });
      }
    }
  }, 30000);
  setupServiceWorker();
  window.addEventListener('online', () => { render(); toast('联网了'); });
  window.addEventListener('offline', () => { render(); });
  setTimeout(paintOffline, 1500);
}

document.addEventListener('DOMContentLoaded', boot);
