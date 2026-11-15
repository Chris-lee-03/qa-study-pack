/* 阶段 3、4、5 的知识点内容：接口自动化技术栈 + 边面边补 + 投递。
 * 阶段 4、5 偏"做事"，用清单（check）代替测试题。
 */
'use strict';

Object.assign(CURRICULUM, {

  's3:0': {
    title: '软件测试基础（用例设计）',
    res: [
      { k: 'video', tag: '必看', name: '软件测试基础：等价类 / 边界值 / 用例设计', search: '软件测试 测试用例 等价类 边界值 设计方法', est: 60, note: '只用来看方法，不用背理论', start: '搜到课程后从第一课正课内容开始，跳过导读和资料介绍' },
      { k: 'practice', tag: '练习', name: '给自己的登录接口写 10 条用例（下面实操就是这件事）' },
      { k: 'skip', tag: '跳过', name: '测试管理理论、CMMI、测试成熟度模型这些考试向内容' },
    ],
    quiz: [
      { q: '边界值分析典型要取哪些点？', o: ['只取边界本身', '边界及其上下（min-1、min、min+1、max-1、max、max+1）', '随机取几个', '取中间值'], a: 1, why: '缺陷最容易藏在边界附近。' },
      { q: '等价类划分的目的是？', o: ['用尽量少的用例覆盖同一类输入', '把所有输入都测一遍', '提高代码覆盖率', '替代边界值'], a: 0, why: '同一等价类里取一个代表值即可。' },
      { q: '一份合格的缺陷报告里，最容易被漏掉的是？', o: ['标题', '复现步骤和环境信息', '严重程度', '提交人'], a: 1, why: '开发照着复现不出来，缺陷就会被退回。' },
      { q: '登录接口要测"密码错误"，这属于哪类用例？', o: ['正常场景', '异常场景', '性能场景', '兼容性场景'], a: 1, why: '接口测试里异常入参至少要和正常用例一样多。' },
      { q: '一个参数有"必填、长度 6-20、只能是字母数字"，用例数量最少怎么设计？', o: ['随便写几条', '等价类取代表值 + 边界取 5/6/20/21 + 必填为空 + 含特殊字符', '只测正确的', '把所有字符都试一遍'], a: 1, why: '这就是等价类 + 边界值 + 异常组合的标准做法。' },
    ],
    practice: {
      task: '给"登录接口"写 10 条测试用例：3 条正常、7 条异常（含至少 3 条边界值），每条写清步骤、输入、预期结果。',
      accept: [
        '10 条用例编号清楚，能独立执行',
        '标出哪几条是等价类、哪几条是边界值',
        '把用例表贴进 README（表格或列表都行）',
      ],
    },
  },

  's3:1': {
    title: 'TestNG（注解 / 断言 / 数据驱动）',
    res: [
      { k: 'video', tag: '必看', name: '云朵拿铁_ TestNG 实战（前半部分，先跳过 Allure）', bv: 'BV1G38iz2ErT', est: 90, start: '从第 2 集开始' },
      { k: 'doc', tag: '查阅', name: 'TestNG 官方文档（GitHub Wiki）', url: 'https://github.com/cbeust/testng/wiki', note: '旧文档页已返回 404，改用官方 GitHub Wiki（已验证能打开）；文档里的示例代码最有用，直接复制到项目里改着跑' },
      { k: 'skip', tag: '跳过', name: '高级监听器、复杂分组策略（后期再补）' },
    ],
    quiz: [
      { q: '想让某个方法在每个测试方法之前执行，用哪个注解？', o: ['@BeforeClass', '@BeforeMethod', '@BeforeTest', '@BeforeSuite'], a: 1, why: '类级别用 @BeforeClass，方法级别用 @BeforeMethod。' },
      { q: '想让用例 B 在用例 A 成功后才执行，用？', o: ['priority', 'dependsOnMethods', 'enabled', 'groups'], a: 1, why: 'dependsOnMethods 建立依赖；priority 只调顺序。' },
      { q: 'testng.xml 的主要作用是？', o: ['写日志', '组织要执行的类/方法/分组和参数', '连接数据库', '生成 jar'], a: 1, why: '它是 TestNG 的执行入口配置。' },
      { q: '数据驱动要传多组参数，用哪个注解？', o: ['@Test(dataProvider = "xxx") 配合 @DataProvider', '@BeforeMethod', '@Parameters 只能读 xml', '@Ignore'], a: 0, why: 'DataProvider 是 TestNG 最常用的参数化方式。' },
    ],
    practice: {
      task: '写 3 个 TestNG 用例（其中 1 个故意失败），用 testng.xml 跑一遍，再用 groups 只跑其中一组。',
      accept: [
        '报告里能明确看到失败的是哪一个、失败原因是什么',
        '分组执行生效（只跑了指定的组）',
        '把两次执行的输出/报告贴出来',
      ],
    },
  },

  's3:2': {
    title: 'Rest-Assured 接口自动化（核心）',
    res: [
      { k: 'doc', tag: '必看', name: 'Rest-Assured 官方文档（Usage 部分，代码优先）', url: 'https://rest-assured.io/', note: '文档里的示例代码最有用：直接复制到项目里改着跑' },
      { k: 'video', tag: '查阅', name: 'B 站 Rest-Assured 实战课', search: 'Rest-Assured Java 接口自动化 实战', est: 480, note: '选 6-10 小时以内的实战向，别选长篇付费课', start: '搜到课程后从第一课正课内容开始，跳过导读和资料介绍' },
      { k: 'skip', tag: '跳过', name: 'Schema 高级校验、复杂 POJO 序列化框架（先用字符串 + jsonPath）' },
    ],
    quiz: [
      { q: '断言响应 JSON 里 data.id 等于 1，正确写法是？', o: ['body("data.id", equalTo(1))', 'assert body.data.id == 1', 'check("data.id") == 1', 'body("data.id") = 1'], a: 0, why: 'given/when/then 结构里用 body(路径, 匹配器)。' },
      { q: '要把上一个接口返回的 token 用在下一个请求里，用？', o: ['response.jsonPath().getString("token")', 'response.body()', 'response.statusCode()', '重新登录一次'], a: 0, why: 'jsonPath 提取 + 变量传递，是最常见的接口依赖处理方式。' },
      { q: '发送 JSON 请求体，通常要配合哪个设置？', o: ['contentType(ContentType.JSON)', 'accept(ContentType.XML)', 'header("Cookie", ...)', '什么都不用'], a: 0, why: '声明 Content-Type 后可以直接传对象或 JSON 字符串。' },
      { q: '断言失败时想看实际响应内容，最方便的做法是？', o: ['打出全部响应', '在 then() 前加 log().all() 或看断言异常信息', '重新发一次', '加断点'], a: 1, why: 'log().all() 会把请求响应都打到控制台，调试必备。' },
      { q: '路径参数 /book/{id} 在 Rest-Assured 里怎么写？', o: ['get("/book/1") 写死', 'get("/book/{id}", 1)', 'post("/book")', 'queryParam("id", 1)'], a: 1, why: 'pathParam 或占位符传参，避免拼字符串。' },
    ],
    practice: {
      task: '对阶段 2 的图书接口写 6 条自动化脚本：含 JWT 鉴权、正常查询、2 条异常入参。',
      accept: [
        'mvn test 能一次跑完全部脚本',
        '至少 1 条用例故意断言失败过一次，并从报告里定位到了实际值',
        '脚本里没有硬编码的重复代码（公共请求方法抽出来了）',
        '项目传到 Gitee，README 写清怎么跑',
      ],
    },
  },

  's3:3': {
    title: '抓包（浏览器 DevTools + Postman）',
    res: [
      { k: 'video', tag: '必看', name: '浏览器 DevTools + Postman 抓包实战', search: '浏览器 DevTools 网络面板 抓包 修改请求 重放 Postman', est: 90, start: '搜到课程后从第一课正课内容开始，跳过导读和资料介绍' },
      { k: 'skip', tag: '跳过', name: 'HTTPS 抓包深度解密、证书底层原理、手机抓包全套折腾（需要时再看）' },
    ],
    quiz: [
      { q: '在浏览器里看一次接口请求的状态码和返回内容，应该打开哪个面板？', o: ['控制台 Console', '网络 Network 面板', '元素 Elements 面板', '应用 Application 面板'], a: 1, why: 'Network 面板能看到每条请求的地址、状态码、请求头和响应内容。' },
      { q: '用浏览器 DevTools 抓自己网站的 HTTPS 请求，需要另外装根证书吗？', o: ['需要，和抓包软件一样', '不需要，浏览器自己就能看自己发的请求', '需要越狱', '只能抓 HTTP'], a: 1, why: 'DevTools 是浏览器自带的，请求本来就是浏览器发的，不用装证书解密。' },
      { q: '想把抓到的请求改个参数再发一次，在 Postman 里怎么做？', o: ['在请求里改掉参数，点 Send 再发一次', '只能重新抓', '导出成文件', '改浏览器地址栏'], a: 0, why: 'Postman 里改参数再 Send，就是构造异常入参用例的常用手段。' },
    ],
    practice: {
      task: '抓一次你自己接口的调用，改一个参数（比如把 id 改成不存在的值）重放，把两次响应差异写下来。',
      accept: [
        '能贴出两次请求和两次响应',
        '说清改参数后服务端返回了什么、状态码变没变',
        '至少成功抓过一次 HTTPS 请求',
      ],
    },
  },

  's3:4': {
    title: 'JMeter（接口基础）',
    res: [
      { k: 'video', tag: '必看', name: 'JMeter 接口测试 + 断言 + 参数化', search: 'JMeter 接口测试 断言 参数化 聚合报告', est: 90, start: '搜到课程后从第一课正课内容开始，跳过导读和资料介绍' },
      { k: 'skip', tag: '跳过', name: '1000 线程高并发调优、分布式压测、性能调优公式' },
    ],
    quiz: [
      { q: 'JMeter 里模拟 20 个并发用户，改哪里？', o: ['线程组的线程数', '循环次数', '断言', '监听器'], a: 0, why: '线程数就是并发用户数，ramp-up 控制加压时间。' },
      { q: '要用不同账号轮流登录，一般用什么？', o: ['手动改', 'CSV Data Set Config', '断言', '定时器'], a: 1, why: 'CSV 参数化是最常用的数据驱动方式。' },
      { q: '想看 90% 响应时间和错误率，看哪个？', o: ['查看结果树', '聚合报告', '断言结果', '函数助手'], a: 1, why: '聚合报告里有平均值、90% 线、TPS、错误率。' },
      { q: '要断言响应里包含 "success"，用哪种断言？', o: ['响应断言（Response Assertion）', '大小断言', '持续时间断言', 'JSON 断言只能断 JSON'], a: 0, why: '响应断言最常用，JSON 断言适合结构化的字段校验。' },
    ],
    practice: {
      task: '用 JMeter 对本地接口做 20 并发、持续 1 分钟的压力测试，导出聚合报告。',
      accept: [
        '报告里能看到 TPS、平均响应时间、90% 线、错误率',
        '能说清这次测试里瓶颈大概在哪',
        '把报告数据贴出来',
      ],
    },
  },

  's3:5': {
    title: 'Redis 基础',
    res: [
      { k: 'video', tag: '必看', name: '尚硅谷 Redis 入门（只看前 3 集）', search: '尚硅谷 Redis 入门 基础', est: 60, note: '只学 set/get、过期时间、缓存是什么', start: '搜到课程后从第一课正课内容开始，跳过导读和资料介绍' },
      { k: 'skip', tag: '跳过', name: '集群、持久化细节、哨兵、分布式锁实现' },
    ],
    quiz: [
      { q: 'Redis 默认端口是？', o: ['3306', '6379', '8080', '27017'], a: 1, why: '3306 是 MySQL，6379 是 Redis。' },
      { q: '存一个字符串再取出来，用哪两条命令？', o: ['SET / GET', 'PUSH / POP', 'ADD / FIND', 'PUT / TAKE'], a: 0, why: '最常用的 String 类型命令。' },
      { q: '缓存最常见的三个坑是？', o: ['穿透、击穿、雪崩', '丢包、乱序、重复', '主从、哨兵、集群', '超时、重试、熔断'], a: 0, why: '这三个词面试常问，本阶段知道概念即可。' },
    ],
    practice: {
      task: '起一个 Redis（本地安装或 Docker），用命令存、取、设过期时间，并在 SpringBoot 里读一次。',
      accept: [
        '贴出 SET / GET / TTL 三条命令的结果',
        'SpringBoot 里读到了刚才存的值',
        '能说出"为什么要用缓存"和"缓存和数据库不一致会怎样"',
      ],
    },
  },

  's3:6': {
    title: 'Linux 常用命令与查日志',
    res: [
      { k: 'video', tag: '必看', name: 'Linux 常用命令速学（测试方向）', search: 'Linux 常用命令 速学 测试 查日志 grep tail', est: 60, note: '只要 cd/ls/cat/grep/tail/chmod 这些', start: '搜到课程后从第一课正课内容开始，跳过导读和资料介绍' },
      { k: 'skip', tag: '跳过', name: '运维、用户权限深度、shell 脚本高级、内核参数' },
    ],
    quiz: [
      { q: '实时看日志新增内容，用哪个命令？', o: ['cat', 'tail -f', 'head', 'less'], a: 1, why: 'tail -f 会跟着文件追加实时输出，排障第一命令。' },
      { q: '在文件里搜 "timeout" 并显示前后 3 行上下文？', o: ['grep timeout', 'grep -n -A3 -B3 timeout 文件', 'find timeout', 'awk timeout'], a: 1, why: '-A 后几行、-B 前几行、-n 显示行号。' },
      { q: '想知道 8080 端口被哪个进程占用？', o: ['ls -l', 'netstat -tunlp | grep 8080 或 ss -lntp', 'df -h', 'top'], a: 1, why: '启动失败报"端口被占用"时就用这条。' },
      { q: '统计日志里 ERROR 出现了多少行？', o: ['grep -c ERROR 文件', 'cat 文件', 'tail 文件', 'ls 文件'], a: 0, why: 'grep -c 只输出计数。' },
    ],
    practice: {
      task: '起一个服务，用命令查出它的进程号、占用端口、日志最后 20 行，并统计日志里 ERROR 出现的次数。',
      accept: [
        '4 条命令和输出都贴出来',
        '能说清 ps / netstat / tail / grep 各自解决什么问题',
        '故意制造一次启动失败，用日志找到了原因',
      ],
    },
  },

  's3:7': {
    title: 'Docker 打包跑起来',
    res: [
      { k: 'video', tag: '必看', name: 'Docker 入门：打包 SpringBoot 镜像', search: 'Docker 入门 打包 SpringBoot 镜像 Dockerfile', est: 60, note: '只看 Dockerfile 和 run 那两节；时间不够先砍', start: '搜到课程后从第一课正课内容开始，跳过导读和资料介绍' },
      { k: 'skip', tag: '跳过', name: 'K8s、Swarm、复杂编排、镜像分层优化' },
    ],
    quiz: [
      { q: '把 SpringBoot 项目打成镜像，要先写什么文件？', o: ['Dockerfile', 'docker-compose.yml', 'Makefile', 'pom.xml 就够了'], a: 0, why: 'Dockerfile 描述怎么构建镜像。' },
      { q: '把宿主机 8080 映射到容器 8080，参数是？', o: ['-p 8080:8080', '-v 8080:8080', '--net 8080', '-e 8080'], a: 0, why: '-p 宿主端口:容器端口。' },
      { q: '看正在运行的容器用哪个命令？', o: ['docker ps', 'docker images', 'docker build', 'docker logs'], a: 0, why: 'docker ps -a 连停止的也看。' },
    ],
    practice: {
      task: '写 Dockerfile 把阶段 2 的项目打成镜像并运行，接口能从浏览器/Postman 访问。',
      accept: ['docker ps 能看到容器在跑', '容器里的接口调通（贴出请求与响应）', '能说清镜像和容器的区别'],
    },
  },

  's3:8': {
    title: 'Allure 报告 + 脚本分层',
    res: [
      { k: 'doc', tag: '必看', name: 'Allure 官方文档（Reports 部分）', url: 'https://docs.qameta.io/allure/', note: '文档里的示例代码最有用：直接复制到项目里改着跑' },
      { k: 'video', tag: '查阅', name: '云朵拿铁_ TestNG 实战（后半段：Allure 集成）', bv: 'BV1G38iz2ErT', est: 60, start: '从第 4 集开始（未确认，是推断：5 集标题都一样，查不到 Allure 从哪集开始，如果第 4 集还是 TestNG 就继续往后找；视频总长 96.5 分钟）' },
      { k: 'skip', tag: '跳过', name: '过度设计框架（自研断言引擎、UI 封装层）' },
    ],
    quiz: [
      { q: 'Allure 报告的生成流程是？', o: ['直接跑测试就有了', '测试时产出 allure-results，再 allure generate/serve 生成报告', '要装数据库', '只能用手写 HTML'], a: 1, why: '结果目录 + 命令行生成，两步。' },
      { q: 'log4j2 想把日志打到控制台，用哪个 appender？', o: ['Console', 'File', 'RollingFile', 'Socket'], a: 0, why: '开发时看控制台，长期留存用 RollingFile。' },
      { q: '测试环境地址在 dev 和 test 两套之间切换，应该怎么做？', o: ['每次手改代码', '抽到配置文件或环境变量里', '写死两个类', '用不同的分支'], a: 1, why: '配置外置是工程化的基本要求。' },
      { q: '脚本分层里，请求方法应该放在哪一层？', o: ['测试类里', '单独的请求封装类（比如 BookApi）', '断言里', '配置文件里'], a: 1, why: '测试类只写业务和断言，请求细节封装起来才能复用。' },
    ],
    practice: {
      task: '给自动化项目加上 Allure 报告、log4j2 日志、请求层/测试层分离。',
      accept: [
        'mvn test 之后能打开一份带用例名和失败原因的 Allure 报告',
        '日志文件里有请求和响应的记录',
        '测试类里看不到拼接 URL 的代码（都封在请求类里）',
      ],
    },
  },

  's3:9': {
    title: '一条命令跑完全套（mvn test）',
    milestone: true, // 里程碑，不计分：做完就算完成，不进阶段平均分
    res: [
      { k: 'doc', tag: '必看', name: 'Maven Surefire 插件文档', url: 'https://maven.apache.org/surefire/maven-surefire-plugin/' },
      { k: 'doc', tag: '查阅', name: 'Maven 官方：构建生命周期', url: 'https://maven.apache.org/guides/introduction/introduction-to-the-lifecycle.html' },
    ],
    quiz: [
      { q: '想让 mvn test 执行 TestNG 用例，通常在 pom 里配什么？', o: ['surefire 插件（可指定 suiteXmlFiles）', '什么都不用配', 'spring-boot 插件', 'assembly 插件'], a: 0, why: 'surefire 是 Maven 跑测试的插件。' },
      { q: '临时跳过测试执行，用哪个参数？', o: ['-DskipTests', '-X', '-o', '-P'], a: 0, why: '-DskipTests 跳过执行但仍编译测试代码。' },
      { q: '"一条命令跑完全套并出报告"的关键是？', o: ['把测试执行和报告生成都绑到 Maven 生命周期上', '写个 bat 脚本', '手动点两次', '用 IDE 的按钮'], a: 0, why: '别人拿到你的仓库只敲一条命令就该能复现。' },
    ],
    practice: {
      task: '让项目在只敲 mvn clean test 的情况下，跑完全部用例并产出报告。',
      accept: [
        '删掉 target 目录重跑依然成功',
        'README 里第一行就写了这一条命令',
        '把命令输出最后几行（用例数、成功失败数）贴出来',
      ],
    },
  },

  's3:10': {
    title: '测试理论',
    res: [
      { k: 'doc', tag: '必看', name: '测试理论速查：测试流程、黑盒方法、缺陷生命周期、怎么写 bug 单', note: '纯概念类：每天只看 10 分钟，看完立刻写一份 bug 单验证一次；不用背大段理论，知道流程和术语就行', start: '搜到课程后从第一课正课内容开始，跳过导读和资料介绍' },
      { k: 'practice', tag: '练习', name: '给核心项目里故意埋的 bug 写 bug 报告（见阶段 3 交付物）' },
      { k: 'skip', tag: '跳过', name: '测试管理理论、CMMI、测试成熟度模型这些考试向内容' },
    ],
    check: [
      '能说清测试流程：需求分析 → 用例设计 → 执行 → 缺陷跟踪 → 回归',
      '知道黑盒方法：等价类、边界值、场景法、错误推测',
      '知道缺陷生命周期：新建 → 指派 → 修复 → 回归验证 → 关闭',
      '能写一份合格的 bug 单：标题、复现步骤、预期结果、实际结果、环境信息',
    ],
    practice: {
      task: '写一份 bug 报告：标题 + 复现步骤 + 预期结果 + 实际结果 + 环境信息，针对一个真实复现过的 bug（比如核心项目里埋的 bug）。',
      accept: [
        '别人照着复现步骤能复现出来',
        '标题一眼能看出问题',
        '写清了环境信息（系统 / 浏览器 / 版本）',
      ],
    },
  },

  's3:11': {
    title: 'UI 自动化入门',
    res: [
      { k: 'search', tag: '查阅', name: 'Selenium 或 Playwright 入门介绍', search: 'Selenium 入门教程 Java 或 Playwright 入门教程', est: 60, note: '只做入门介绍，知道能干什么、怎么跑起来就行', start: '搜到课程后从第一课正课内容开始，跳过导读和资料介绍' },
      { k: 'skip', tag: '跳过', name: 'UI 自动化框架封装、Page Object 深度、复杂等待策略（时间不够先砍）' },
    ],
    check: [
      '知道 Selenium / Playwright 是干什么的',
      '能跑通一个打开浏览器、打开页面、断言标题的最小例子',
      '能说清 UI 自动化和接口自动化的区别（为什么接口优先）',
    ],
    practice: {
      task: '用 Selenium 或 Playwright 写一个最小例子：打开浏览器，打开任意网页，断言页面标题。',
      accept: ['浏览器真的打开了', '标题断言通过', '能说清 UI 自动化为什么只做入门'],
    },
  },

  's4:0': {
    title: 'CI/CD 概念',
    res: [
      { k: 'video', tag: '查阅', name: 'CI/CD 入门：Jenkins / GitHub Actions 是干嘛的（懂概念即可）', search: 'Jenkins 入门 CI CD 是什么 流程', est: 30, start: '搜到课程后从第一课正课内容开始，跳过导读和资料介绍' },
      { k: 'skip', tag: '跳过', name: '本地完整搭建 Jenkins 集群、Pipeline 高级语法' },
    ],
    check: [
      '能说出一次构建的完整流程：拉代码 → 编译 → 跑测试 → 出报告 → 通知',
      '在自己的 Gitee/GitHub 上真开过一次流水线（Actions 或 GitLab CI）',
      '能解释 CI 和 CD 的区别',
    ],
  },

  's4:1': {
    title: '八股（只抓测开实习高频）',
    res: [
      { k: 'doc', tag: '必看', name: 'JavaGuide（八股主站，免费在线）', url: 'https://javaguide.cn/' },
      { k: 'doc', tag: '查阅', name: '小林coding（网络 + 数据库图解）', url: 'https://xiaolincoding.com/' },
      { k: 'practice', tag: '练习', name: '牛客网面经：搜「Java接口自动化 测开实习 面经」，建自己的错题笔记', url: 'https://www.nowcoder.com/discuss' },
      { k: 'skip', tag: '跳过', name: '分布式、微服务、中间件高级、Spring 源码深度、JUC 全套源码（被问到再补）' },
    ],
    check: [
      'Java 基础与集合、MySQL 索引与事务、HTTP、SpringBoot 基础、Redis 基础各能答 3 个问题',
      'JVM 只背 3–5 个高频考点，跳过源码深度解析',
      '计算机网络基础能说清 TCP 三次握手、HTTP 与 HTTPS 区别',
      '每个答案都能举一个自己项目里的例子',
      '八股每天只背 10 分钟（回合③），不单独加时间',
    ],
  },

  's4:2': {
    title: 'JVM 高频基础',
    res: [
      { k: 'doc', tag: '必看', name: 'JavaGuide：JVM 部分（只看内存区域 + GC 概念）', url: 'https://javaguide.cn/' },
      { k: 'skip', tag: '跳过', name: 'GC 调优参数、收集器源码、JIT 编译细节' },
    ],
    check: [
      '能画出 JVM 内存区域并说清每个区域放什么',
      '能说清怎么判断对象可以回收，以及至少 3 个收集器名字',
      '能说出 3 个常见 OOM 场景和排查方向',
    ],
  },

  's4:3': {
    title: '算法刷题（只做简单题）',
    res: [
      { k: 'practice', tag: '必看', name: '代码随想录：数组 → 链表 → 哈希表 → 字符串 → 栈与队列（按这个顺序刷）', url: 'https://programmercarl.com/' },
      { k: 'practice', tag: '练习', name: 'LeetCode「Krahets 笔面试精选 88 题」（只做其中的简单题）', url: 'https://leetcode.cn/studyplan/selected-coding-interview/' },
      { k: 'practice', tag: '练习', name: 'LeetCode Hot 100（只挑简单题）', url: 'https://leetcode.cn/problem-list/2cktkvj/' },
      { k: 'skip', tag: '跳过', name: '中等题、困难题、竞赛题、DP 高阶' },
    ],
    check: [
      '每天 1 道简单题，坚持 2 周',
      '简单题能在 15 分钟内写完并一次通过',
      '一道题先自己想 10 分钟，做不完就先看答案再默写，周末补做',
      '按类型整理笔记（数组 / 链表 / 哈希表 / 字符串 / 栈与队列）',
    ],
  },

  's4:4': {
    title: '项目复盘与口述稿',
    res: [
      { k: 'practice', tag: '必做', name: '写两份口述稿：①图书管理后端 ②接口自动化项目' },
    ],
    check: [
      '后端稿：技术选型、分层结构、踩过什么 bug、怎么排查的',
      '自动化稿：为什么这么设计脚本、异常场景怎么覆盖、Allure 报告有什么用、token 过期怎么处理',
      '每份 3 分钟讲完，对着念一遍掐时间',
    ],
  },

  's4:5': {
    title: '简历 + 仓库整理',
    res: [
      { k: 'practice', tag: '必做', name: '用之前给过的两个项目片段模板改，一页纸' },
    ],
    check: [
      '一页纸，项目经历写清技术栈 + 你做的事 + 可验证的结果',
      '每个仓库都有 README，写清怎么跑、怎么测',
      '仓库里没有垃圾文件（IDE 配置、target、随手写的测试类）',
      '至少找一个人帮你看一遍简历',
    ],
  },

  's5:0': {
    title: '项目小优化',
    res: [{ k: 'practice', tag: '必做', name: '给自动化项目补报告细节和异常兜底' }],
    check: [
      '测试报告里有失败用例的响应内容，不看代码也能定位',
      '脚本里异常有兜底，不会因为一个用例挂掉整轮',
      '用例失败时能一眼看出是接口问题还是断言写错',
    ],
  },

  's5:1': {
    title: '录一段 3 分钟演示',
    res: [{ k: 'practice', tag: '必做', name: '录屏：两个项目各 90 秒' }],
    check: [
      '3 分钟内讲完两个项目（做了什么、怎么跑、结果）',
      '录完自己看一遍，把听不懂的地方改掉',
      '视频存好，面试时可以随时发链接',
    ],
  },

  's5:2': {
    title: '模拟面试',
    res: [
      { k: 'practice', tag: '练习', name: '牛客实习面经专区：搜关键词对照自己的项目练', url: 'https://www.nowcoder.com/discuss' },
      { k: 'practice', tag: '练习', name: '自问自答 20 个常见问题（Java 基础 / 集合 / MySQL / HTTP / 测试用例 / 项目）' },
    ],
    check: [
      '自问自答练过 20 个常见问题',
      '被问到不会的，能说出思路和你会怎么查，而不是沉默',
      '对着简历里的每一行都能展开讲 2 分钟',
      '每周至少做 1 次模拟面试（自己练或找朋友 mock）',
    ],
  },

  's5:3': {
    title: '投递（两批：1/4 第一批 + 2/1 第二批）',
    res: [
      { k: 'practice', tag: '必做', name: '三个渠道：牛客职位搜索 / BOSS直聘 / 实习僧' },
      { k: 'practice', tag: '必做', name: '关键词：接口自动化测试、测试开发、QA 自动化' },
    ],
    check: [
      '第一批 1/4 起投小公司 / 日常实习（练面试、拿反馈）；第二批 2/1 起投 30–50 家，全部记进投递记录',
      '每天固定一个时段投递和跟进，不是想投才投',
      '每周跟进一次没有回音的岗位',
      '专升本的现实：投递量是变量，数量要够',
    ],
  },

  's5:4': {
    title: '找人内推',
    res: [{ k: 'practice', tag: '必做', name: '学长学姐、老师、同学、技术群，至少开口 5 次' }],
    check: [
      '至少找过 5 个人（学长学姐、老师、同学、技术群）',
      '有一条内推真的提交了',
      '开口的话术准备好：一句话说清你是谁、找什么岗、能做什么',
    ],
  },

  's5:5': {
    title: 'JD 筛选',
    res: [{ k: 'practice', tag: '必做', name: '只投写代码的岗，避开伪实习' }],
    check: [
      '只投写代码、写接口脚本的岗位',
      '看到"纯手工点点点"的实习直接跳过',
      '把 JD 里的关键词抄进投递记录，用来对照自己缺什么',
    ],
  },

  's5:6': {
    title: '每次面试后 24 小时内复盘',
    res: [{ k: 'practice', tag: '必做', name: '一次面试 = 一条复盘 + 一条待补清单' }],
    check: [
      '每次面试后当天记下被问到的题和答得不好的地方',
      '被问倒的点在 24 小时内补上并写下来',
      '连续几次都卡在同一个点，就说明该专门练它',
    ],
  },

});
