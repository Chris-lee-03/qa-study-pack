/* 数据层：计划内容 + 纯函数（不碰 DOM，可以用 node 直接测） */
'use strict';

const PLAN = {
  title: '接口自动化 / 测开实习 · 学习包',
  goal: '拿到第一份垂直技术实习：接口自动化测试 / 初级测试开发',
  rules: [
    '单次连续学习不超过 30 分钟，回合之间休息 5 分钟',
    '回合①必须有产出（能跑的代码或提交记录），不能只看视频；阶段 1 看视频并跟着敲，阶段 2 起直接写项目代码，视频只在卡住时看',
    '状态差的日子：敲 15 分钟代码也算当日完成，不彻底躺平',
    '每周 6 天学习 + 1 个缓冲日，缓冲日只补漏和周复盘，不学新内容；周末用 2–3 小时整块时间只做项目',
    '进度落后时先砍阶段 3，不挤阶段 2；砍阶段 3 时不砍 TestNG / Rest-Assured / Allure 的文档示例代码实操，先砍其他阶段 3 内容（比如 Docker）；LeetCode 10 分钟做不完就先看答案再默写，周末补做',
    '投递不排在最后：第 50 天（2027-01-04）先投小公司 / 日常实习练面试拿反馈，2 月 1 日第二批（春招）',
  ],
  daily: {
    rounds: [
      { id: 'code', label: '回合① 动手写代码', hint: '阶段 1 看视频并跟着敲；阶段 2 起直接写项目代码，视频只在卡住时看；必须有产出（能跑的代码或提交记录），不能只看视频', minutes: 40 },
      { id: 'doc', label: '回合② 做题 / 查文档', hint: '按阶段区分：阶段 1 做题（how2j 在线练习、廖雪峰示例代码直接敲一遍）；阶段 2 官方文档当工具书，只查配置和注解的写法；阶段 3 文档示例代码直接复制到项目里改着跑；纯概念类每天只看 10 分钟，看完立刻用 Postman 或写用例验证一次', minutes: 20 },
      { id: 'quiz', label: '回合③ 八股 + 算法', hint: '八股 10 分钟 + LeetCode 简单题 1 道 10 分钟；10 分钟做不完就先看答案再默写，周末补做', minutes: 20 },
      { id: 'test', label: '回合④ 测试核心', hint: '从第 1 周开始，每天一件小事，轮换用例设计 / HTTP / SQL / Linux / Postman；1/4 投递开始后改为口述稿和面试题练习', minutes: 10, tasks: ['第 1 天 用例设计：给登录接口写 3 条用例（账号密码都对→登录成功；密码错→提示密码错误；用户名空着→提示用户名不能为空），写备忘录里就行', '第 2 天 HTTP：按 F12 打开浏览器开发者工具，切到“网络”，刷新任意网页，看一条请求的状态码是 200 还是 404', '第 3 天 SQL：打开 sqlbolt.com 做第 1 课，写一条 SELECT 查询', '第 4 天 Linux：打开电脑终端，敲 pwd、ls、cd 这 3 条命令看看结果', '第 5 天 Postman：打开 Postman，对 https://jsonplaceholder.typicode.com/posts/1 发一个 GET 请求，看返回的 JSON 和状态码 200'] },
    ],
    badDayMinutes: 15,
    badDayRule: '状态极差的日子只完成回合①的 15 分钟，也算今天完成',
  },
  stages: [
    {
      id: 's1', no: 1, name: 'JavaSE 基础 + Git + Maven', weeks: 3,
      items: [
        'Java 基础语法：变量、分支、循环、数组',
        '面向对象：类与对象、封装、继承、多态、抽象类、接口',
        '集合框架：ArrayList、LinkedList、HashMap、HashSet（重点）',
        '异常处理 try-catch-finally',
        'IO（只学概念），不深挖 NIO',
        '多线程（只学概念；重点：测开 / 后端共用八股）',
        'Git：init / add / commit / push / 简单分支，代码传 Gitee',
        'Maven：看懂 pom.xml、引入依赖、刷新依赖',
        '简历初版：先写一版，一页纸，11 月 30 日前完成，之后每周改一次',
      ],
      skip: ['JVM 底层', '并发锁 / JUC 源码', '高级 IO', 'GUI / Swing / NIO'],
      deliverable: '学生信息管理控制台项目（增删改查），12 月 6 日前完成，托管到 Gitee',
      pass: '能独立写类、用集合完成增删改查、把代码提交到 Gitee',
    },
    {
      id: 's2', no: 2, name: 'MySQL + HTTP + SpringBoot + MyBatis（压缩版）', weeks: 3,
      items: [
        'MySQL：建表、增删改查、多表 join 查询',
        'HTTP：GET/POST、请求头响应头、状态码、JSON 请求体',
        'SpringBoot：快速搭项目、Controller 开发接口、收发 JSON',
        'MyBatis：Mapper 编写，实现数据库 CRUD',
        'Postman 调通自己写的每一个接口',
        'SQL 多表查询与数据校验：多表联查 + 数据校验（面试高频）',
      ],
      skip: ['索引 / 事务 / 隔离级别（挪到阶段 4 当八股背）', 'MySQL 底层调优', 'MVCC 源码', '复杂存储过程'],
      deliverable: '图书管理后端接口：新增、查询、修改、删除——必须自己写，带参数校验、统一返回格式、全局异常处理；Postman 可调用，数据落 MySQL。深内容（Spring 原理 / 事务 / 并发 / 设计模式）留到入职后；时间不够先从阶段 3 砍，绝不挤阶段 2',
      pass: '自己写的接口 Postman 调通，数据库数据正确变更',
    },
    {
      id: 's3', no: 3, name: '接口自动化核心技术栈', weeks: null,
      items: [
        '测试基础：测试用例、等价类、边界值、场景法、缺陷报告（看懂即可）',
        'TestNG：断言、分组、依赖、参数化、testng.xml（JUnit5 只了解差异）',
        'Rest-Assured：GET/POST、传参、JSON 解析、响应断言、JWT 鉴权场景',
        '抓包：浏览器 DevTools + Postman，练到能改请求参数、复现一次 bug',
        'JMeter 入门：线程组 + HTTP 请求 + 断言 + 聚合报告 + CSV 参数化（5 天）',
        'Redis 只学基础：set/get、理解缓存，不搞高级特性',
        'Linux：grep / tail -f / awk 查日志，启停服务',
        'Docker 入门：只学把 SpringBoot 打成镜像并跑起来，时间不够先砍',
        'Allure 或 ExtentReports 出报告 + log4j2 日志 + 多环境配置',
        '一条命令 mvn test 跑完全套并出报告（里程碑，不计分）',
        '测试理论：测试流程、黑盒方法、缺陷生命周期、怎么写 bug 单',
        'UI 自动化入门：Selenium 或 Playwright 入门介绍（只做入门）',
      ],
      skip: ['Selenium UI 自动化（只做入门介绍）', '高级压测', 'K8s', '复杂 Docker 编排'],
      deliverable: '针对阶段 2 的图书管理接口写一整套自动化脚本：正常场景 + 异常入参 + JWT，可批量执行出报告，Gitee 开源。最核心的实操：先按接口文档写用例表（等价类 / 边界值）→ Rest-Assured + TestNG 分层 → SQL 校验数据库写入 → 一条命令跑完 → Allure 报告 → 接 CI → 故意埋 5–10 个 bug 验证用例能抓住它们，写成 bug 报告。Rest-Assured 小脚本 1/3 前先出雏形（覆盖 2–3 个接口、10–15 条用例），其余在 1/31 前补齐',
      pass: '新增一个业务接口，能独立配套写出自动化脚本',
    },
    {
      id: 's4', no: 4, name: '工程化 + 八股 + 刷题（边投边补）', weeks: 4,
      items: [
        'CI/CD 概念：懂一次构建流程；实际接 GitHub Actions 跑一次流水线',
        '八股：Java 基础与集合、MySQL 索引事务、HTTP、SpringBoot、Redis',
        'JVM 只背 3–5 个高频考点，跳过源码深度解析',
        'LeetCode 只做简单题，每天 1 道（回合③ 10 分钟做不完就先看答案再默写，周末补做）',
        '项目复盘：整理两个项目的踩坑与 bug 排查过程，写两份 3 分钟口述稿',
        '简历 + 仓库整理：一页简历、两个项目、README 写清怎么跑怎么测',
      ],
      skip: ['Spring 源码', 'JVM 调优源码', '分布式 / 微服务 / 消息队列'],
      deliverable: '简历初版 + 两个干净的项目仓库',
      pass: '能在 5 分钟内讲清两个项目：做了什么、踩了什么坑、怎么排查',
    },
    {
      id: 's5', no: 5, name: '项目优化 + 模拟面试 + 投递', weeks: 8,
      items: [
        '项目小优化：测试报告输出、异常捕获完善',
        '录一段 3 分钟屏幕演示，用来讲项目',
        '模拟面试：每周至少 1 次模拟面试，对着简历自问自答，重点练讲项目',
        '投递：自动化测试 + 测试开发实习；1/4 第一批（小公司 / 日常实习，练面试拿反馈），2/1 第二批（春招，30–50 家）',
        '内推优先：学长学姐、老师、同学、技术群，至少问 5 次',
        'JD 筛选：必须写代码、写接口脚本；避开纯手工点点点的伪实习',
        '每次面试后 24 小时内补上被问倒的那个点',
      ],
      skip: ['为了投递去报付费培训班'],
      deliverable: '拿到实习 offer（优先能远程或每周 3 天的，给毕设留余量）',
      pass: '至少一次真实面试走完全程，并拿到 offer',
    },
  ],
  phases: [
    {
      id: 'p1', title: '第一段：11/16–1/3（做出能放简历的东西）', range: '2026-11-16 ~ 2027-01-03',
      goal: 'Java 基础、图书管理后端（自己写 CRUD）、一个 10–15 条用例的 Rest-Assured 小脚本；11/16 到 1/4 共 49 天，每天 90 分钟约 73 小时',
      weeks: [
        { week: 1, range: '11/16–11/22', items: '1-1 基础语法与数组、1-7 Git' },
        { week: 2, range: '11/23–11/29', items: '1-2 面向对象、1-3 集合；11/30 前出简历初稿' },
        { week: 3, range: '11/30–12/6', items: '1-4 异常、1-5 IO（只学概念）、1-6 多线程（只学概念）、1-8 Maven；完成学生信息管理控制台项目并放 Gitee' },
        { week: 4, range: '12/7–12/13', items: '2-1 MySQL、2-2 HTTP + Postman' },
        { week: 5, range: '12/14–12/20', items: '2-3 SpringBoot、2-4 MyBatis' },
        { week: 6, range: '12/21–12/27', items: '2-5 图书管理后端（自己写 CRUD，含参数校验、统一返回格式、全局异常处理）、2-6 SQL 多表查询；12/27 为检查点，没做完就砍功能' },
        { week: 7, range: '12/28–1/3', items: '3-1 用例设计、3-2 TestNG、3-3 Rest-Assured；覆盖 2–3 个接口写 10–15 条用例；更新简历放上项目和仓库' },
      ],
    },
    {
      id: 'p2', title: '第二段：1/4–1/31（第一批投递，同时补项目）', range: '2027-01-04 ~ 2027-01-31',
      goal: '1/4 起投小公司和日常实习，目的是练面试、拿反馈，不指望拿 offer',
      items: [
        '补齐项目：脚本分层（3-9）、SQL 校验数据库写入、埋 5–10 个 bug 并写成 bug 单、Allure 报告、一条命令跑完（3-10）、测试理论（3-11）',
        '1/17 根据面试反馈复盘，调整后面的重点',
      ],
    },
    {
      id: 'p3', title: '第三段：2/1–3/30（春招主战场）', range: '2027-02-01 ~ 2027-03-30',
      goal: '2/1 第二批投递（春招），投 30–50 家，同时找内推（至少问 5 次）',
      items: [
        '接 CI（GitHub Actions）；Linux、抓包、Docker、JMeter、Redis 只做入门，时间不够先砍 Docker',
        '写两份 3 分钟口述稿，录 3 分钟演示',
        '每周至少 1 次模拟面试；每次真实面试后 24 小时内复盘',
        '整理简历和仓库：一页简历、两个项目、README 写清怎么跑怎么测',
      ],
    },
  ],
  milestones: [
    { date: '2026-11-30', label: '简历初稿完成（之后每周改一次）', kind: 'check' },
    { date: '2026-12-27', label: '检查点：图书管理后端没做完就砍功能', kind: 'check' },
    { date: '2027-01-04', label: '第一批投递：小公司 / 日常实习（练面试、拿反馈，不指望拿 offer）', kind: 'hard' },
    { date: '2027-01-17', label: '根据面试反馈复盘，调整后面的重点', kind: 'check' },
    { date: '2027-02-01', label: '第二批投递（春招），投 30–50 家 + 内推至少问 5 次', kind: 'hard' },
    { date: '2027-03-31', label: '还没 offer → 降到功能测试，但只接受有自动化机会的岗位；入职 3 个月内必须开始写脚本，否则继续投测开或初级开发', kind: 'stop' },
    { date: '2027-05-31', label: '还没有 offer → 同时启动第二条路（考公 / 事业单位 / 国企）；本周就查目标岗位的报名和考试时间，只记日期，不用现在备考', kind: 'stop' },
  ],
  review: {
    everyWeeks: 1,
    questions: [
      '能独立写出简单的 CRUD 后端接口吗？',
      '能写自动化脚本完成接口调用和断言吗？',
      'Git 提交、Maven 依赖、MySQL 基础操作熟练吗？',
      '这周投了几家？聊了几个在职的人？',
      '这周实际学了几个小时？和计划的差距在哪？',
    ],
    levels: ['吃力', '一般', '顺利'],
    stopLoss: '连续两次复盘都很吃力：放弃完整测开目标，收缩到接口自动化，求职瞄准自动化测试岗，先拿到垂直实习',
    neverLearn: ['JUC 高级锁、JVM 调优源码', 'Spring 源码深度解析', 'Docker / K8s 复杂运维', '深度性能压测', 'Selenium UI 自动化'],
  },
  applications: {
    startDate: '2027-01-04',
    statuses: ['想投', '已投', '笔试', '一面', '二面', 'HR', 'offer', '挂了'],
    channels: ['内推', 'BOSS直聘', '实习僧', '牛客', '官网', '学校就业网', '其他'],
    layers: [
      '中小厂 测试 / 测开 实习',
      '外包 / 人力外包（门槛最低，能上手真实项目）',
      '甲方 IT 部门、国企 / 银行科技子公司',
      '大厂（可以投，别把希望压这里）',
    ],
  },
};

/* ---------------- 日期工具（一律用本地时间的 YYYY-MM-DD，避免时区偏移） ---------------- */

function pad2(n) { return (n < 10 ? '0' : '') + n; }

function dateKey(d) {
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
}

function todayKey(now) {
  return dateKey(now ? new Date(now) : new Date());
}

function parseDay(key) {
  const p = String(key).split('-').map(Number);
  return new Date(p[0], p[1] - 1, p[2]);
}

function addDays(key, n) {
  const d = parseDay(key);
  d.setDate(d.getDate() + n);
  return dateKey(d);
}

function daysBetween(fromKey, toKey) {
  const a = parseDay(fromKey), b = parseDay(toKey);
  return Math.round((b - a) / 86400000);
}

function daysUntil(targetKey, fromKey) {
  return daysBetween(fromKey || todayKey(), targetKey);
}

function fmtCN(key) {
  const d = parseDay(key);
  return (d.getMonth() + 1) + '月' + d.getDate() + '日';
}

/* ---------------- 打卡与连击 ---------------- */

function emptyDay() {
  return { rounds: { code: false, doc: false, quiz: false, test: false }, badDay: false, note: '', secs: {} };
}

/** 这一天算不算完成：状态差的日子只要敲了代码就算。 */
function dayDone(day) {
  if (!day) return false;
  const r = day.rounds || {};
  if (day.badDay) return !!r.code;
  return !!(r.code && r.doc && r.quiz && r.test);
}

function doneCount(day) {
  if (!day) return 0;
  const r = day.rounds || {};
  return (r.code ? 1 : 0) + (r.doc ? 1 : 0) + (r.quiz ? 1 : 0) + (r.test ? 1 : 0);
}

/** 连击天数：今天没完成就从昨天往前数。 */
function calcStreak(days, today) {
  const t = today || todayKey();
  let cursor = dayDone(days[t]) ? t : addDays(t, -1);
  let n = 0;
  let guard = 0;
  while (dayDone(days[cursor]) && guard < 3650) {
    n += 1;
    cursor = addDays(cursor, -1);
    guard += 1;
  }
  return n;
}

function weekStats(days, today) {
  const t = today || todayKey();
  let done = 0, minutes = 0;
  for (let i = 0; i < 7; i += 1) {
    const k = addDays(t, -i);
    const d = days[k];
    if (dayDone(d)) done += 1;
    if (d && d.secs) minutes += Math.round(Object.values(d.secs).reduce((a, b) => a + b, 0) / 60);
  }
  return { done, minutes };
}

/* ---------------- 单个知识点的进度：实操 60% + 测试 20% + 复述 20%，视频不计分 ---------------- */

function emptyItem(est) {
  return {
    res: {},                                   // 每个小节各自的进度：{ "0": {pct, at} }
    video: { url: '', pct: 0, est: est || 0, lastWatchAt: null }, // 老字段，保留兼容
    quiz: { best: null, tries: 0 },
    check: [],
    practice: { done: false, note: '' },
    manual: false,
    stageMarked: false,                        // 手动完成是「标记阶段完成」按钮批量标的：取消阶段完成时只清这些，自己逐项勾过的不动
    recall: false,                             // 不看资料能独立做出来：过了的硬门槛
  };
}

function normalizeItem(rec, cur) {
  const it = emptyItem(cur && cur.est);
  if (!rec || typeof rec !== 'object') return it;

  // 小节进度：按 cur.res 的下标来；没传 cur（比如 migrate）时原样保留，别把已有的进度清掉
  const res = rec.res && typeof rec.res === 'object' && !Array.isArray(rec.res) ? rec.res : {};
  if (cur && cur.res) {
    cur.res.forEach((r, i) => {
      if (r.k !== 'video') return;
      const old = res[String(i)] || {};
      it.res[String(i)] = {
        pct: Math.min(100, Math.max(0, Number(old.pct) || 0)),
        at: typeof old.at === 'string' ? old.at : null,
      };
    });
  } else {
    Object.keys(res).forEach((k) => {
      const old = res[k] || {};
      it.res[k] = {
        pct: Math.min(100, Math.max(0, Number(old.pct) || 0)),
        at: typeof old.at === 'string' ? old.at : null,
      };
    });
  }

  const v = rec.video && typeof rec.video === 'object' ? rec.video : {};
  it.video = {
    url: typeof v.url === 'string' ? v.url : '',
    pct: Math.min(100, Math.max(0, Number(v.pct) || 0)),
    est: Number(v.est) || (cur && cur.est) || 0,
    lastWatchAt: typeof v.lastWatchAt === 'string' ? v.lastWatchAt : null,
  };
  // 老数据：只有一个总进度，挪到第一个视频小节上
  if (it.video.pct > 0 && Object.keys(it.res).length && !Object.values(it.res).some((x) => x.pct > 0)) {
    it.res['0'] = { pct: it.video.pct, at: it.video.lastWatchAt };
  }

  const q = rec.quiz && typeof rec.quiz === 'object' ? rec.quiz : {};
  it.quiz = { best: q.best == null ? null : Math.max(0, Number(q.best) || 0), tries: Math.max(0, Number(q.tries) || 0) };
  // 没传 cur 时也别把清单勾选清掉（migrate 走这里）
  const total = cur && cur.check ? cur.check.length : 0;
  it.check = total
    ? new Array(total).fill(false).map((_, i) => !!(rec.check && rec.check[i]))
    : (Array.isArray(rec.check) ? rec.check.map(Boolean) : []);
  const p = rec.practice && typeof rec.practice === 'object' ? rec.practice : {};
  it.practice = { done: !!p.done, note: typeof p.note === 'string' ? p.note : '' };
  it.manual = !!rec.manual;
  it.stageMarked = !!rec.stageMarked;
  it.recall = !!rec.recall;
  return it;
}

/** 这个知识点里要看的视频小节 */
function videoRes(cur) {
  return ((cur && cur.res) || []).map((r, i) => ({ r, i })).filter((x) => x.r.k === 'video');
}

/** 视频整体进度 = 各小节进度的平均（没有小节就退回老的总进度） */
function videoPct(rec, cur) {
  const it = normalizeItem(rec, cur);
  const list = videoRes(cur);
  if (!list.length) return it.video.pct;
  const sum = list.reduce((a, x) => a + ((it.res[String(x.i)] || {}).pct || 0), 0);
  return Math.round(sum / list.length);
}

/** 一个知识点当前的完成度，附带各段各自的百分比，方便在界面里拆开显示。
 * 计分：实操 60% + 测试 20% + 复述 20%，视频只做参考、不计分。
 * 过了的硬门槛：分数到 80% 并且勾了「不看资料能独立做出来」（recall）。
 * 里程碑（比如 mvn test 一条命令）不计分：做完实操就算完成，不进阶段平均分。
 */
function itemProgress(rec, cur) {
  const it = normalizeItem(rec, cur);
  const milestone = !!(cur && cur.milestone);
  if (it.manual) return { pct: 100, parts: [{ key: 'manual', label: '手动', w: 1, pct: 100 }], done: true, scored: !milestone };
  if (milestone) {
    const done = !!it.practice.done;
    return { pct: done ? 100 : 0, parts: [{ key: 'practice', label: '实操', w: 1, pct: done ? 100 : 0 }], done, scored: false };
  }
  const parts = [];
  if (cur && cur.quiz && cur.quiz.length) {
    parts.push({ key: 'quiz', label: '测试', w: 0.2, pct: it.quiz.best == null ? 0 : Math.round((it.quiz.best / cur.quiz.length) * 100) });
  } else if (cur && cur.check && cur.check.length) {
    const done = it.check.filter(Boolean).length;
    parts.push({ key: 'check', label: '清单', w: 0.8, pct: Math.round((done / cur.check.length) * 100) });
  }
  if (cur && cur.practice) parts.push({ key: 'practice', label: '实操', w: 0.6, pct: it.practice.done ? 100 : 0 });
  parts.push({ key: 'recall', label: '复述', w: 0.2, pct: it.recall ? 100 : 0 });
  if (!parts.length) return { pct: 0, parts: [], done: false, scored: true };
  const wsum = parts.reduce((a, p) => a + p.w, 0);
  const pct = Math.min(100, Math.round((parts.reduce((a, p) => a + p.w * p.pct, 0) / wsum)));
  return { pct, parts, done: pct >= KP_DONE && it.recall, scored: true };
}

const KP_DONE = 80; // 分数到 80% 并且勾了复述，才算这个知识点过了

/* ---------------- 阶段进度 ---------------- */

function stageProgress(stage, saved, curMap) {
  const st = saved || {};
  const marks = st.items || [];
  const items = stage.items.length;
  let sum = 0;
  let done = 0;
  let scored = 0;
  for (let i = 0; i < items; i += 1) {
    const cur = curMap ? curMap(stage.id + ':' + i) : null;
    const p = itemProgress(marks[i], cur);
    if (!p.scored) continue; // 里程碑不进平均分
    scored += 1;
    sum += p.pct;
    if (p.done) done += 1;
  }
  const pct = st.finishedAt ? 100 : (scored ? Math.round(sum / scored) : 0);
  return { done, items: scored, all: items, pct, finished: !!st.finishedAt };
}

function overallProgress(state, curMap) {
  let sum = 0;
  let total = 0;
  let all = 0;
  PLAN.stages.forEach((s) => {
    const items = s.items.length;
    const st = (state.stages && state.stages[s.id]) || {};
    const marks = st.items || [];
    for (let i = 0; i < items; i += 1) {
      const cur = curMap ? curMap(s.id + ':' + i) : null;
      const p = itemProgress(marks[i], cur);
      all += 1;
      if (!p.scored) continue; // 里程碑不进平均分
      sum += p.pct;
      total += 1;
    }
  });
  return { done: Math.round(sum / 100 * 10) / 10, total, all, pct: total ? Math.round(sum / total) : 0 };
}

/* ---------------- 阶段完成 / 取消 ---------------- */

/** 点「标记阶段完成」：记完成日期；本阶段里还没手动过的知识点记成手动完成，并打上“按钮标的”记号。
 * 自己已经逐项勾过（manual 但没记号）的、以及测验/实操/清单这些真进度，原样不动。
 */
function markStageDone(state, stageId, today, curMap) {
  const stage = PLAN.stages.find((s) => s.id === stageId);
  const st = state.stages && state.stages[stageId];
  if (!stage || !st) return false;
  st.finishedAt = today || todayKey();
  st.items = stage.items.map((_, i) => {
    const cur = curMap ? curMap(stageId + ':' + i) : null;
    const it = normalizeItem(st.items[i], cur);
    if (!it.manual) { it.manual = true; it.stageMarked = true; }
    return it;
  });
  return true;
}

/** 取消「阶段完成」：清掉完成日期；只把按钮批量标的那几项恢复未完成。
 * 自己逐项勾过、做过测验/实操/清单的，原样保留；杀后台重开也不会再变回去（脏数据在 migrate 里已经清过）。
 */
function cancelStageDone(state, stageId, curMap) {
  const stage = PLAN.stages.find((s) => s.id === stageId);
  const st = state.stages && state.stages[stageId];
  if (!stage || !st) return false;
  st.finishedAt = null;
  st.items = stage.items.map((_, i) => {
    const cur = curMap ? curMap(stageId + ':' + i) : null;
    const it = normalizeItem(st.items[i], cur);
    if (it.stageMarked) { it.manual = false; it.stageMarked = false; }
    return it;
  });
  return true;
}

/* ---------------- B 站链接 ---------------- */

function bvFromText(text) {
  const m = String(text || '').match(/BV[0-9A-Za-z]{10}/);
  return m ? m[0] : '';
}

function biliSearchUrl(keyword) {
  return 'https://search.bilibili.com/all?keyword=' + encodeURIComponent(String(keyword || ''));
}

function biliVideoUrl(bv) {
  return 'https://www.bilibili.com/video/' + bv;
}

function biliPlayerUrl(bv) {
  return 'https://player.bilibili.com/player.html?bvid=' + bv + '&page=1&high_quality=1&danmaku=0&autoplay=0';
}

/** 粗算：去看了多久，换算成百分比（拿你填的视频长度当分母）。 */
function pctFromMinutes(minutes, estMinutes) {
  const est = Number(estMinutes) || 0;
  if (!est || !minutes) return 0;
  return Math.min(100, Math.round((Number(minutes) / est) * 100));
}

/** 小节该跳到哪个链接：优先自己填的、其次 BV、最后是搜索页 */
function resLink(r) {
  if (!r) return '';
  if (r.url) return r.url;
  if (r.bv) return biliVideoUrl(r.bv);
  if (r.search) return biliSearchUrl(r.search);
  return '';
}

/* ---------------- 题库 ---------------- */

/** 把所有知识点里的题目摊平成一维题库 */
function flatQuestions(cur) {
  const out = [];
  Object.keys(cur || {}).sort().forEach((key) => {
    const item = cur[key] || {};
    (item.quiz || []).forEach((q, i) => {
      out.push({ id: key + '#' + i, key: key, qi: i, q: q, title: item.title || key });
    });
  });
  return out;
}

function bankStats(state, cur) {
  const all = flatQuestions(cur);
  const bank = (state && state.bank) || {};
  let seen = 0;
  let right = 0;
  let wrong = 0;
  const wrongIds = [];
  all.forEach((item) => {
    const b = bank[item.id];
    if (!b) return;
    seen += 1;
    right += Number(b.r) || 0;
    wrong += Number(b.w) || 0;
    if (b.last === 'wrong') wrongIds.push(item.id);
  });
  const tries = right + wrong;
  return { total: all.length, seen, right, wrong, acc: tries ? Math.round((right / tries) * 100) : 0, wrongIds };
}

/** 记一次答题结果 */
function markAnswer(state, id, correct, at) {
  if (!state.bank) state.bank = {};
  const b = state.bank[id] || { r: 0, w: 0, last: null, at: null };
  if (correct) b.r += 1; else b.w += 1;
  b.last = correct ? 'right' : 'wrong';
  b.at = at || todayKey();
  state.bank[id] = b;
  return b;
}

/** 抽题：mode = 'random' | 'wrong' | 'key' */
function pickQuestions(state, cur, mode, key, count) {
  const all = flatQuestions(cur);
  let pool = all;
  if (mode === 'wrong') {
    const ids = bankStats(state, cur).wrongIds;
    pool = all.filter((x) => ids.indexOf(x.id) >= 0);
  } else if (mode === 'key' && key) {
    pool = all.filter((x) => x.key === key);
  }
  const picked = pool.slice();
  for (let i = picked.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = picked[i];
    picked[i] = picked[j];
    picked[j] = t;
  }
  return count ? picked.slice(0, count) : picked;
}

/* ---------------- 复盘 ---------------- */

function nextReviewDate(state) {
  const every = PLAN.review.everyWeeks * 7;
  const start = state.startDate || todayKey();
  const n = (state.reviews || []).length;
  return addDays(start, every * (n + 1));
}

function reviewDue(state, today) {
  const t = today || todayKey();
  return daysBetween(t, nextReviewDate(state)) <= 0;
}

/** 连续两次“吃力”（前两题都选了最低档）→ 该止损收缩。 */
function shouldStopLoss(reviews) {
  const rs = (reviews || []).slice(-2);
  if (rs.length < 2) return false;
  return rs.every((r) => {
    const a = r.answers || {};
    const hard = ['q1', 'q2', 'q3'].filter((k) => a[k] === 0).length;
    return hard >= 2;
  });
}

/* ---------------- 投递 ---------------- */

function appStats(apps) {
  const list = apps || [];
  const by = {};
  PLAN.applications.statuses.forEach((s) => { by[s] = 0; });
  list.forEach((a) => { by[a.status] = (by[a.status] || 0) + 1; });
  const active = list.filter((a) => ['已投', '笔试', '一面', '二面', 'HR'].indexOf(a.status) >= 0).length;
  return { total: list.length, active, by };
}

function parseCsvList(text) {
  return String(text || '')
    .split(/[,，、\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/* ---------------- 日历（.ics）：iOS 上真正能响的提醒 ---------------- */

function icsEscape(s) {
  return String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
}

function icsStamp(key, hhmm) {
  return key.replace(/-/g, '') + 'T' + String(hhmm).replace(':', '') + '00';
}

/**
 * 生成一个每天重复的学习提醒（默认 19 周，周一到周五；覆盖 11/16–3/30 的学习期）。
 * @param {string} startKey 开始日期 YYYY-MM-DD
 * @param {string} hhmm 提醒时间 HH:MM
 * @param {number} minutes 时长
 */
function buildIcs(startKey, hhmm, minutes, summary) {
  const weeks = 19;
  const endKey = addDays(startKey, weeks * 7);
  const start = icsStamp(startKey, hhmm);
  const endMinutes = Number(hhmm.split(':')[0]) * 60 + Number(hhmm.split(':')[1]) + Number(minutes || 30);
  const eh = pad2(Math.floor(endMinutes / 60) % 24);
  const em = pad2(endMinutes % 60);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//study-app//CN',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:studypack-' + startKey + '-' + hhmm.replace(':', '') + '@local',
    'DTSTAMP:' + icsStamp(todayKey(), '00:00') + 'Z',
    'DTSTART:' + start,
    'DTEND:' + startKey.replace(/-/g, '') + 'T' + eh + em + '00',
    'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR;UNTIL=' + endKey.replace(/-/g, '') + 'T235959',
    'SUMMARY:' + icsEscape(summary || '学习回合：打开 IDE 先敲代码'),
    'DESCRIPTION:' + icsEscape('回合① 动手写代码 40min → 休息 → 回合② 做题/查文档 20min → 回合③ 八股+算法 20min → 回合④ 测试核心 10min。状态差就只做 15 分钟代码。'),
    'BEGIN:VALARM',
    'TRIGGER:-PT5M',
    'ACTION:DISPLAY',
    'DESCRIPTION:' + icsEscape('5 分钟后开始学习回合'),
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.join('\r\n') + '\r\n';
}

/* ---------------- 状态 ---------------- */

function defaultState(today) {
  const t = today || todayKey();
  const stages = {};
  PLAN.stages.forEach((s) => { stages[s.id] = { items: s.items.map(() => emptyItem()), startedAt: null, finishedAt: null }; });
  return {
    version: 2,
    startDate: t,
    settings: { remindAt: '20:00', badDayMinutes: PLAN.daily.badDayMinutes },
    days: {},
    stages: stages,
    reviews: [],
    apps: [],
    bank: {},
  };
}

/** 补齐缺字段、把坏字段改回合法值，兼容以后加东西。 */
function migrate(raw, today) {
  const st = defaultState(today);
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return st;
  const isDay = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s);

  if (isDay(raw.startDate)) st.startDate = raw.startDate;
  if (raw.settings && typeof raw.settings === 'object') {
    if (typeof raw.settings.remindAt === 'string' && /^\d{1,2}:\d{2}$/.test(raw.settings.remindAt)) {
      st.settings.remindAt = raw.settings.remindAt;
    }
    if (Number.isFinite(raw.settings.badDayMinutes)) st.settings.badDayMinutes = raw.settings.badDayMinutes;
  }
  if (raw.days && typeof raw.days === 'object' && !Array.isArray(raw.days)) {
    Object.keys(raw.days).forEach((k) => {
      const d = raw.days[k];
      if (!isDay(k) || !d || typeof d !== 'object') return;
      const r = d.rounds && typeof d.rounds === 'object' ? d.rounds : {};
      st.days[k] = {
        rounds: { code: !!r.code, doc: !!r.doc, quiz: !!r.quiz, test: !!r.test },
        badDay: !!d.badDay,
        note: typeof d.note === 'string' ? d.note : '',
        secs: d.secs && typeof d.secs === 'object' && !Array.isArray(d.secs) ? d.secs : {},
      };
    });
  }
  if (Array.isArray(raw.reviews)) st.reviews = raw.reviews.filter((r) => r && typeof r === 'object');
  if (Array.isArray(raw.apps)) {
    st.apps = raw.apps.filter((a) => a && typeof a === 'object' && typeof a.company === 'string' && a.company);
  }
  if (raw.bank && typeof raw.bank === 'object' && !Array.isArray(raw.bank)) {
    Object.keys(raw.bank).forEach((k) => {
      const b = raw.bank[k];
      if (!b || typeof b !== 'object') return;
      st.bank[k] = { r: Number(b.r) || 0, w: Number(b.w) || 0, last: b.last === 'right' ? 'right' : b.last === 'wrong' ? 'wrong' : null, at: isDay(b.at) ? b.at : null };
    });
  }
  if (raw.stages && typeof raw.stages === 'object') {
    PLAN.stages.forEach((s) => {
      const cur = raw.stages[s.id] && typeof raw.stages[s.id] === 'object' ? raw.stages[s.id] : {};
      const old = Array.isArray(cur.items) ? cur.items : [];
      st.stages[s.id] = {
        // 布尔值只可能是旧版「标记阶段完成」按钮批量写进去的（正常逐项记录都是对象）：
        // 阶段还标着完成 → 留下来，并记成按钮标的，取消时能清掉；
        // 阶段已经取消（finishedAt 为空）→ 这是取消后剩下的脏数据，直接清掉；
        // 布尔值本身不带测验/实操/清单记录，清掉不会丢真正学出来的进度。
        items: s.items.map((_, i) => {
          const rec = old[i];
          if (typeof rec === 'boolean') {
            if (rec && isDay(cur.finishedAt)) return Object.assign(emptyItem(), { manual: true, stageMarked: true });
            return emptyItem();
          }
          return normalizeItem(rec);
        }),
        startedAt: isDay(cur.startedAt) ? cur.startedAt : null,
        finishedAt: isDay(cur.finishedAt) ? cur.finishedAt : null,
      };
    });
  }
  return st;
}

/* node 里也能用 */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    PLAN, pad2, dateKey, todayKey, parseDay, addDays, daysBetween, daysUntil, fmtCN,
    emptyDay, dayDone, doneCount, calcStreak, weekStats,
    emptyItem, normalizeItem, itemProgress, videoRes, videoPct, stageProgress, overallProgress, markStageDone, cancelStageDone, KP_DONE,
    bvFromText, biliSearchUrl, biliVideoUrl, biliPlayerUrl, pctFromMinutes, resLink,
    flatQuestions, bankStats, markAnswer, pickQuestions,
    nextReviewDate, reviewDue, shouldStopLoss, appStats, parseCsvList, buildIcs, icsEscape,
    defaultState, migrate,
  };
}
