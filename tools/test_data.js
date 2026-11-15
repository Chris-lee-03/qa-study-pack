/* data.js 的逻辑测试：node tools/test_data.js */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const web = path.join(__dirname, '..', 'web');
const sandbox = { module: { exports: {} }, console };
sandbox.exports = sandbox.module.exports;
vm.createContext(sandbox);
['curriculum.js', 'curriculum-a.js', 'curriculum-b.js', 'data.js'].forEach((name) => {
  vm.runInContext(fs.readFileSync(path.join(web, name), 'utf8'), sandbox, { filename: name });
});
const D = sandbox.module.exports;
const CUR = vm.runInContext('CURRICULUM', sandbox);

let pass = 0, fail = 0;
function ok(name, cond, extra) {
  if (cond) { pass += 1; console.log('  ok  ' + name); }
  else { fail += 1; console.log('FAIL  ' + name + (extra ? '  → ' + extra : '')); }
}

console.log('计划数据');
ok('五个阶段', D.PLAN.stages.length === 5, D.PLAN.stages.length);
ok('每阶段都有必学项', D.PLAN.stages.every((s) => s.items.length >= 5));
ok('每阶段都有产出和通过标准', D.PLAN.stages.every((s) => s.deliverable && s.pass && (s.weeks == null || s.weeks > 0)));
ok('四回合', D.PLAN.daily.rounds.length === 4);
ok('回合总时长约 90 分钟', D.PLAN.daily.rounds.reduce((a, r) => a + r.minutes, 0) === 90, D.PLAN.daily.rounds.reduce((a, r) => a + r.minutes, 0));
ok('回合④是测试核心，带第一周 5 件小事', D.PLAN.daily.rounds[3].id === 'test' && (D.PLAN.daily.rounds[3].tasks || []).length === 5);
ok('阶段周数 3/3/三段', D.PLAN.stages[0].weeks === 3 && D.PLAN.stages[1].weeks === 3 && D.PLAN.stages[2].weeks === null);
ok('阶段知识点 9/6/12/6/7', D.PLAN.stages.map((s) => s.items.length).join(',') === '9,6,12,6,7');
ok('复盘 5 问', D.PLAN.review.questions.length === 5);
ok('七个关键节点', D.PLAN.milestones.length === 7);
ok('简历初稿 2026-11-30', D.PLAN.milestones[0].date === '2026-11-30' && /每周改一次/.test(D.PLAN.milestones[0].label));
ok('检查点 2026-12-27', D.PLAN.milestones[1].date === '2026-12-27' && /砍功能/.test(D.PLAN.milestones[1].label));
ok('面试复盘 2027-01-17', D.PLAN.milestones[3].date === '2027-01-17');
ok('第二批投递 2027-02-01', D.PLAN.milestones[4].date === '2027-02-01');
ok('3/31 保底带自动化条件', D.PLAN.milestones[5].date === '2027-03-31' && /自动化机会/.test(D.PLAN.milestones[5].label));
ok('5/31 本周查报名时间', D.PLAN.milestones[6].date === '2027-05-31' && /本周就查/.test(D.PLAN.milestones[6].label));
ok('三段式时间线', D.PLAN.phases.length === 3 && D.PLAN.phases[0].weeks.length === 7 && D.PLAN.phases[0].weeks[1].items.includes('11/30') && D.PLAN.phases[0].weeks[5].items.includes('12/27'));
ok('回合①必须有产出', /必须有产出/.test(D.PLAN.daily.rounds[0].hint));
ok('回合③ 10 分钟 LeetCode', /10 分钟做不完/.test(D.PLAN.daily.rounds[2].hint));
ok('回合④ 投递后改口述稿', /口述稿/.test(D.PLAN.daily.rounds[3].hint));
ok('回合②按阶段区分', /做题/.test(D.PLAN.daily.rounds[1].hint) && /工具书/.test(D.PLAN.daily.rounds[1].hint) && /复制到项目/.test(D.PLAN.daily.rounds[1].hint));
ok('回合②含 how2j 和廖雪峰', /how2j/.test(D.PLAN.daily.rounds[1].hint) && /廖雪峰/.test(D.PLAN.daily.rounds[1].hint));
ok('回合②纯概念类每天 10 分钟', /纯概念类每天只看 10 分钟/.test(D.PLAN.daily.rounds[1].hint));
ok('砍阶段 3 不砍 TestNG/Rest-Assured/Allure', D.PLAN.rules.some((r) => /不砍 TestNG/.test(r) && /先砍其他阶段 3 内容/.test(r)));
ok('规则含缓冲日和砍阶段 3', D.PLAN.rules.some((r) => /缓冲日/.test(r)) && D.PLAN.rules.some((r) => /先砍阶段 3/.test(r)));
ok('S1 IO/多线程只学概念', D.PLAN.stages[0].items[4].includes('只学概念') && D.PLAN.stages[0].items[5].includes('只学概念'));
ok('S1 简历 11/30', D.PLAN.stages[0].items[8].includes('11 月 30 日'));
ok('S3 三段呈现', D.PLAN.stages[2].weeks === null && D.PLAN.stages[2].deliverable.includes('1/3 前先出雏形'));
ok('第一批投递 2027-01-04', D.PLAN.milestones[2].date === '2027-01-04' && D.PLAN.applications.startDate === '2027-01-04');

console.log('日期');
ok('dateKey', D.dateKey(new Date(2026, 9, 4)) === '2026-10-04');
ok('addDays 跨月', D.addDays('2026-10-31', 1) === '2026-11-01');
ok('addDays 跨年', D.addDays('2026-12-31', 1) === '2027-01-01');
ok('daysBetween', D.daysBetween('2026-10-04', '2027-02-01') === 120, D.daysBetween('2026-10-04', '2027-02-01'));
ok('daysUntil 从今天算', D.daysUntil('2027-02-01', '2027-01-01') === 31);

console.log('打卡与连击');
const days = {};
ok('没记录不算完成', D.dayDone(days['2026-10-01']) === false);
days['2026-10-01'] = { rounds: { code: true, doc: true, quiz: true, test: true }, badDay: false };
ok('四回合齐了才算完成', D.dayDone(days['2026-10-01']) === true);
days['2026-10-02'] = { rounds: { code: true, doc: false, quiz: false, test: false }, badDay: false };
ok('只做了 1 个回合不算完成', D.dayDone(days['2026-10-02']) === false);
days['2026-10-02'].badDay = true;
ok('状态差：只敲代码也算完成', D.dayDone(days['2026-10-02']) === true);
ok('连击=2', D.calcStreak(days, '2026-10-02') === 2, D.calcStreak(days, '2026-10-02'));
days['2026-10-03'] = { rounds: { code: false, doc: false, quiz: false, test: false }, badDay: false };
ok('今天没做时从昨天数', D.calcStreak(days, '2026-10-03') === 2, D.calcStreak(days, '2026-10-03'));
ok('doneCount', D.doneCount(days['2026-10-01']) === 4);
const wk = D.weekStats(days, '2026-10-02');
ok('周统计天数', wk.done === 2, JSON.stringify(wk));

console.log('知识点进度');
const curQ = { est: 100, quiz: [{ a: 0 }, { a: 1 }, { a: 2 }, { a: 3 }], practice: {} };
const rec0 = D.emptyItem(100);
ok('初始 0%', D.itemProgress(rec0, curQ).pct === 0);
rec0.video.pct = 50;
ok('视频不计分：只看视频还是 0%', D.itemProgress(rec0, curQ).pct === 0, D.itemProgress(rec0, curQ).pct);
rec0.quiz.best = 4;
ok('测试满分 → 20%', D.itemProgress(rec0, curQ).pct === 20, D.itemProgress(rec0, curQ).pct);
rec0.practice.done = true;
ok('加实操 → 80%', D.itemProgress(rec0, curQ).pct === 80, D.itemProgress(rec0, curQ).pct);
ok('到 80% 但没勾复述不算过', D.itemProgress(rec0, curQ).done === false);
rec0.recall = true;
ok('勾了复述才算过', D.itemProgress(rec0, curQ).done === true);
ok('三段拆得开', D.itemProgress(rec0, curQ).parts.map((p) => p.key).join(',') === 'quiz,practice,recall');
const recManual = D.normalizeItem({ manual: true }, curQ);
ok('手动标记 = 100%', D.itemProgress(recManual, curQ).pct === 100);
const curCheck = { est: 60, check: ['a', 'b', 'c'] };
const recCheck = D.normalizeItem({ check: [true, false, false] }, curCheck);
ok('清单型：勾 1/3 → 26%', D.itemProgress(recCheck, curCheck).pct === 26, D.itemProgress(recCheck, curCheck).pct);
ok('清单长度按内容补齐', D.normalizeItem({}, curCheck).check.length === 3);
ok('滑块越界被夹住', D.normalizeItem({ video: { pct: 999 } }, curCheck).video.pct === 100);
const curMilestone = { milestone: true, quiz: [{ a: 0 }, { a: 1 }, { a: 2 }], practice: {} };
ok('里程碑：没做实操是 0%，不计分', D.itemProgress(D.emptyItem(), curMilestone).pct === 0 && D.itemProgress(D.emptyItem(), curMilestone).scored === false);
ok('里程碑：实操做完就 100% 且算过', (() => { const r = D.emptyItem(); r.practice.done = true; const p = D.itemProgress(r, curMilestone); return p.pct === 100 && p.done === true; })());

console.log('B 站链接');
ok('从链接里抠 BV 号', D.bvFromText('https://www.bilibili.com/video/BV1xx411c7mD?spm=1') === 'BV1xx411c7mD');
ok('没有 BV 号返回空', D.bvFromText('随便一段字') === '');
ok('搜索链接会转义', D.biliSearchUrl('Java 集合').indexOf('Java%20%E9%9B%86%E5%90%88') > 0);
ok('播放器链接带 bvid', D.biliPlayerUrl('BV1xx411c7mD').indexOf('bvid=BV1xx411c7mD') > 0);
ok('粗算：25 分钟 / 估 100 分钟 = 25%', D.pctFromMinutes(25, 100) === 25);
ok('粗算封顶 100%', D.pctFromMinutes(300, 100) === 100);
ok('没填估时就不粗算', D.pctFromMinutes(30, 0) === 0);

console.log('阶段进度');
const st = { stages: {} };
D.PLAN.stages.forEach((s) => { st.stages[s.id] = { items: s.items.map(() => D.emptyItem()) }; });
const curAll = (key) => (key === 's3:9' ? { milestone: true, practice: {} } : { est: 60, quiz: [{ a: 0 }, { a: 0 }], practice: {} });
st.stages.s1.items[0] = D.normalizeItem({ video: { pct: 100 } }, curAll());
const p1 = D.stageProgress(D.PLAN.stages[0], st.stages.s1, curAll);
ok('阶段 1：只看完视频不算分', p1.done === 0 && p1.pct === 0, JSON.stringify(p1));
st.stages.s1.items[0].quiz.best = 2;
st.stages.s1.items[0].practice.done = true;
const p2 = D.stageProgress(D.PLAN.stages[0], st.stages.s1, curAll);
ok('到 80% 但没勾复述不算过', p2.done === 0 && p2.pct === 9, JSON.stringify(p2));
st.stages.s1.items[0].recall = true;
const p3 = D.stageProgress(D.PLAN.stages[0], st.stages.s1, curAll);
ok('勾了复述才算过', p3.done === 1, JSON.stringify(p3));
const all = D.overallProgress(st, curAll);
ok('总进度算得出：39 个计分 + 1 个里程碑', all.total === 39 && all.all === 40 && all.pct >= 2 && all.pct <= 4, JSON.stringify(all));

console.log('复盘');
const st2 = D.defaultState('2026-10-04');
ok('下次复盘 = 起始 + 7 天', D.nextReviewDate(st2) === '2026-10-11', D.nextReviewDate(st2));
ok('今天不用复盘', D.reviewDue(st2, '2026-10-04') === false);
ok('到了复盘日要复盘', D.reviewDue(st2, '2026-10-12') === true);
ok('一次吃力不算止损', D.shouldStopLoss([{ answers: { q1: 0, q2: 0, q3: 1 } }]) === false);
ok('连续两次吃力 → 止损', D.shouldStopLoss([
  { answers: { q1: 0, q2: 0, q3: 1 } },
  { answers: { q1: 0, q2: 1, q3: 0 } },
]) === true);
ok('一次顺利打断止损', D.shouldStopLoss([
  { answers: { q1: 0, q2: 0, q3: 0 } },
  { answers: { q1: 2, q2: 2, q3: 2 } },
]) === false);

console.log('投递');
const apps = [
  { company: 'A', status: '已投' },
  { company: 'B', status: '一面' },
  { company: 'C', status: '挂了' },
];
const as = D.appStats(apps);
ok('总数', as.total === 3);
ok('进行中', as.active === 2, JSON.stringify(as));
ok('按状态计数', as.by['一面'] === 1);

console.log('日历文件');
const ics = D.buildIcs('2026-10-05', '20:00', 90, '学习回合');
ok('有 VCALENDAR', ics.indexOf('BEGIN:VCALENDAR') === 0);
ok('有 RRULE 周一到周五', ics.indexOf('RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR') > 0);
ok('DTSTART 正确', ics.indexOf('DTSTART:20261005T200000') > 0);
ok('DTEND = 21:30', ics.indexOf('T213000') > 0, ics.split('\r\n').find((l) => l.startsWith('DTEND')));
ok('有提前 5 分钟提醒', ics.indexOf('TRIGGER:-PT5M') > 0);
ok('CRLF 换行', ics.indexOf('\r\n') > 0);
ok('逗号被转义', D.icsEscape('a,b;c') === 'a\\,b\\;c');

console.log('分小节进度');
const cur2 = { res: [{ k: 'video', est: 60 }, { k: 'doc' }, { k: 'video', est: 30 }], quiz: [{ a: 0 }, { a: 0 }], practice: {} };
const r2 = D.normalizeItem({}, cur2);
ok('两条视频各记各的', Object.keys(r2.res).join(',') === '0,2', Object.keys(r2.res).join(','));
ok('没看不给分', D.videoPct(r2, cur2) === 0);
const r3 = D.normalizeItem({ res: { 0: { pct: 100 }, 2: { pct: 50 } } }, cur2);
ok('视频取平均 75%', D.videoPct(r3, cur2) === 75, D.videoPct(r3, cur2));
ok('视频进度不计分：知识点进度还是 0%', D.itemProgress(r3, cur2).pct === 0, D.itemProgress(r3, cur2).pct);
ok('老的整体进度挪到第一条', D.videoPct(D.normalizeItem({ video: { pct: 60 } }, cur2), cur2) === 30);
ok('doc 小节不算视频', D.videoRes(cur2).length === 2);

console.log('内容完整性');
const keys = Object.keys(CUR);
ok('40 个知识点都有内容', keys.length === 40, keys.length);
ok('每阶段数量 9/6/12/6/7', ['s1', 's2', 's3', 's4', 's5'].every((sid, i) => keys.filter((k) => k.startsWith(sid + ':')).length === [9, 6, 12, 6, 7][i]));
ok('只有 1 个里程碑（s3:9 mvn test）', keys.filter((k) => CUR[k].milestone).join(',') === 's3:9');
ok('每个视频小节都有起始提示', keys.every((k) => (CUR[k].res || []).every((r) => r.k !== 'video' || typeof r.start === 'string')));
ok('多线程测验 7 道', (CUR['s1:5'].quiz || []).length === 7);
ok('s3:3 已改成 DevTools + Postman', CUR['s3:3'].title.indexOf('DevTools') > 0);
ok('s4:3 只做简单题', CUR['s4:3'].title.indexOf('只做简单题') > 0);
ok('MyBatis 文档不是 404', CUR['s2:3'].res.find((r) => r.k === 'doc').url.startsWith('https://mybatis.net.cn/'));
ok('TestNG 文档不是 404', CUR['s3:1'].res.find((r) => r.k === 'doc').url.startsWith('https://github.com/cbeust/testng/wiki'));
ok('S1 廖雪峰改成练习（敲代码）', ['s1:0', 's1:1', 's1:2', 's1:3'].every((id) => { const e = CUR[id].res.find((r) => r.url && r.url.includes('liaoxuefeng.com/wiki/1252599548343744')); return e && e.k === 'practice' && /敲/.test(e.note || ''); }));
ok('S1:0 有 how2j 在线练习', CUR['s1:0'].res.some((r) => r.url === 'https://how2j.cn/' && r.k === 'practice'));
ok('SpringBoot/MyBatis 文档当工具书', /工具书/.test(CUR['s2:2'].res.find((r) => r.k === 'doc').note || '') && /工具书/.test(CUR['s2:3'].res.find((r) => r.k === 'doc').note || ''));
ok('TestNG/Rest-Assured/Allure 示例代码直接跑', ['s3:1', 's3:2', 's3:8'].every((id) => /复制到项目/.test(CUR[id].res.find((r) => r.k === 'doc').note || '')));
ok('HTTP/测试理论每天 10 分钟', /10 分钟/.test(CUR['s2:1'].res.find((r) => r.k === 'doc').note || '') && /10 分钟/.test(CUR['s3:10'].res.find((r) => r.k === 'doc').note || ''));
ok('Allure 起始集标明未确认', CUR['s3:8'].res.find((r) => r.k === 'video').start.includes('未确认'));
ok('IO 从 583 集开始', CUR['s1:4'].res.find((r) => r.k === 'video').start.includes('从第 583 集'));
ok('IO 跳过提示是 579-582 集', CUR['s1:4'].res.find((r) => r.k === 'video').start.includes('579-582'));
ok('多线程从 413 集开始', CUR['s1:5'].res.find((r) => r.k === 'video').start.includes('从第 413 集'));
ok('多线程跳过提示是 404-412 集', CUR['s1:5'].res.find((r) => r.k === 'video').start.includes('404-412'));
ok('4-2 八股每天 10 分钟', CUR['s4:1'].check.some((x) => /每天只背 10 分钟/.test(x)));
ok('4-4 LeetCode 10 分钟规则', CUR['s4:3'].check.some((x) => /先自己想 10 分钟/.test(x)));
ok('4-5 口述稿 3 分钟', CUR['s4:4'].check.some((x) => /3 分钟讲完/.test(x)));
ok('5-3 两批投递', CUR['s5:3'].title.includes('两批'));
ok('每个都有资源清单', keys.every((k) => (CUR[k].res || []).length > 0));
ok('每个都有标题', keys.every((k) => typeof CUR[k].title === 'string' && CUR[k].title.length > 2));
ok('技术点有题、做事点有清单', keys.every((k) => (CUR[k].quiz || []).length || (CUR[k].check || []).length));
ok('视频小节都有链接或搜索词', keys.every((k) => (CUR[k].res || []).every((r) => r.k !== 'video' || r.bv || r.url || r.search)));
ok('单选题都有选项和解析', keys.every((k) => (CUR[k].quiz || []).every((q) => q.why && q.o.length >= 3 && q.a >= 0 && q.a < q.o.length)));
ok('实操都有验收标准', keys.every((k) => !CUR[k].practice || CUR[k].practice.accept.length >= 2));
ok('BV 号格式正确', keys.every((k) => (CUR[k].res || []).every((r) => !r.bv || /^BV[0-9A-Za-z]{10}$/.test(r.bv))));

console.log('题库');
const flat = D.flatQuestions(CUR);
ok('题库摊平后有 98 题', flat.length === 98, flat.length);
ok('题目 id 唯一', new Set(flat.map((x) => x.id)).size === flat.length);
const stB = D.defaultState('2026-10-04');
D.markAnswer(stB, 's1:0#0', false, '2026-10-04');
D.markAnswer(stB, 's1:0#1', true, '2026-10-04');
const bs = D.bankStats(stB, CUR);
ok('错题进错题本', bs.wrongIds.join(',') === 's1:0#0', bs.wrongIds.join(','));
ok('正确率 50%', bs.acc === 50, bs.acc);
ok('做过 2 题', bs.seen === 2);
D.markAnswer(stB, 's1:0#0', true, '2026-10-05');
ok('做对后移出错题本', D.bankStats(stB, CUR).wrongIds.length === 0);
ok('随机抽 10 题', D.pickQuestions(stB, CUR, 'random', null, 10).length === 10);
ok('按知识点抽题', D.pickQuestions(stB, CUR, 'key', 's2:0', 0).every((q) => q.key === 's2:0'));
ok('题库总数 = 各点题数之和', bs.total === keys.reduce((a, k) => a + ((CUR[k].quiz || []).length), 0));
ok('存档保留题库记录', D.migrate({ bank: { 's1:0#0': { r: 1, w: 2, last: 'wrong', at: '2026-10-01' } } }, '2026-10-04').bank['s1:0#0'].w === 2);

console.log('存档兼容');
const raw = { days: { '2026-10-01': { rounds: { code: true } } }, stages: { s1: { items: [true, false], finishedAt: '2026-10-01' } }, reviews: 'x' };
const mig = D.migrate(raw, '2026-10-04');
ok('坏字段被修好', Array.isArray(mig.reviews));
ok('s1 补齐成 9 项', mig.stages.s1.items.length === D.PLAN.stages[0].items.length, mig.stages.s1.items.length);
ok('保留已有打卡', mig.days['2026-10-01'].rounds.code === true);
ok('老版本的勾被当成手动完成', mig.stages.s1.items[0].manual === true && mig.stages.s1.items[0].stageMarked === true && mig.stages.s1.items[1].manual === false);
ok('老勾的进度算 100%', D.itemProgress(mig.stages.s1.items[0], { est: 60 }).pct === 100);
ok('空输入返回默认', D.migrate(null).stages.s1.items.length === D.PLAN.stages[0].items.length);
ok('知识点记录结构完整', Object.keys(D.migrate(null).stages.s1.items[0]).join(',') === 'res,video,quiz,check,practice,manual,stageMarked,recall');

console.log('阶段完成 / 取消');
ok('空记录带 stageMarked 标记', D.emptyItem().stageMarked === false);
ok('normalizeItem 保留 stageMarked', D.normalizeItem({ manual: true, stageMarked: true }, { est: 60 }).stageMarked === true);

// 用户手机上的坏状态：9 个布尔 true，finishedAt 已取消 → 进 load 就该被清掉
const badRaw = { stages: { s1: { items: [true, true, true, true, true, true, true, true, true], finishedAt: null } } };
const badMig = D.migrate(badRaw, '2026-11-16');
ok('取消后剩下的批量勾被清掉', badMig.stages.s1.items.every((it) => it.manual === false && it.stageMarked === false));
ok('清掉后阶段进度回到 0%', D.stageProgress(D.PLAN.stages[0], badMig.stages.s1, curAll).pct === 0 && D.stageProgress(D.PLAN.stages[0], badMig.stages.s1, curAll).finished === false);

// 阶段还标着完成时，布尔勾留下来并记成按钮标的
const keptRaw = { stages: { s1: { items: [true, false], finishedAt: '2026-11-16' } } };
const keptMig = D.migrate(keptRaw, '2026-11-16');
ok('还标着完成时布尔勾留下来', keptMig.stages.s1.items[0].manual === true && keptMig.stages.s1.items[0].stageMarked === true && keptMig.stages.s1.items[1].manual === false);

// migrate 不能把真正学出来的进度清掉（小节进度、清单勾选）
const realRaw = { stages: { s1: { items: [{ res: { '0': { pct: 50, at: '2026-11-16' } }, video: { url: '', pct: 0, est: 0, lastWatchAt: null }, quiz: { best: 2, tries: 1 }, check: [], practice: { done: true, note: 'x' }, manual: false, recall: true }] }, s4: { items: [{ res: {}, video: { url: '', pct: 0, est: 0, lastWatchAt: null }, quiz: { best: null, tries: 0 }, check: [true, true, false], practice: { done: false, note: '' }, manual: false, recall: false }] } } };
const realMig = D.migrate(realRaw, '2026-11-16');
ok('migrate 保留小节进度', realMig.stages.s1.items[0].res['0'].pct === 50);
ok('migrate 保留测验/实操/复述', realMig.stages.s1.items[0].quiz.best === 2 && realMig.stages.s1.items[0].practice.done === true && realMig.stages.s1.items[0].recall === true);
ok('migrate 保留清单勾选', realMig.stages.s4.items[0].check.join(',') === 'true,true,false');

// 标记 → 取消一整套：自己过的两项不动，批量标的恢复未完成
const stM = D.defaultState('2026-11-16');
stM.stages.s1.items[0].quiz.best = 2; stM.stages.s1.items[0].practice.done = true; stM.stages.s1.items[0].recall = true;
stM.stages.s1.items[1].manual = true;              // 自己逐项勾的
stM.stages.s1.items[2].quiz.best = 1;              // 只做了一半测验
ok('不存在的阶段不处理', D.markStageDone(stM, 'sx', '2026-11-16', curAll) === false && D.cancelStageDone(stM, 'sx', curAll) === false);
ok('标记阶段完成', D.markStageDone(stM, 's1', '2026-11-16', curAll) === true && stM.stages.s1.finishedAt === '2026-11-16');
ok('标记后全部手动完成', stM.stages.s1.items.every((it) => it.manual === true));
ok('自己勾过的那项没打批量记号', stM.stages.s1.items[1].stageMarked === false);
ok('其余项打了批量记号', stM.stages.s1.items[0].stageMarked === true && stM.stages.s1.items.slice(2).every((it) => it.stageMarked === true));
ok('标记后阶段进度 100%', D.stageProgress(D.PLAN.stages[0], stM.stages.s1, curAll).pct === 100);
ok('取消阶段完成', D.cancelStageDone(stM, 's1', curAll) === true && stM.stages.s1.finishedAt === null);
ok('取消后批量标的恢复未完成', stM.stages.s1.items.slice(2).every((it) => it.manual === false && it.stageMarked === false));
ok('取消后自己过的两项还过着', D.itemProgress(stM.stages.s1.items[0], curAll('s1:0')).done === true && stM.stages.s1.items[1].manual === true);
ok('取消后半道测验还在', stM.stages.s1.items[2].quiz.best === 1);
ok('取消后阶段进度回到真实值', D.stageProgress(D.PLAN.stages[0], stM.stages.s1, curAll).pct === 23 && D.stageProgress(D.PLAN.stages[0], stM.stages.s1, curAll).done === 2);

// 用户完整流程：坏状态进 load 被清掉 → 再点一次标记 → 再取消 → 全干净
const flow = D.migrate(badRaw, '2026-11-16');
D.markStageDone(flow, 's1', '2026-11-16', curAll);
ok('坏状态清掉后重新标记仍可用', flow.stages.s1.finishedAt === '2026-11-16' && flow.stages.s1.items.every((it) => it.manual === true));
D.cancelStageDone(flow, 's1', curAll);
ok('再取消后全部干净', flow.stages.s1.finishedAt === null && flow.stages.s1.items.every((it) => it.manual === false && it.stageMarked === false));

console.log('');
console.log(fail === 0 ? `全部通过：${pass} 项` : `${pass} 项通过，${fail} 项失败`);
process.exit(fail === 0 ? 0 : 1);
