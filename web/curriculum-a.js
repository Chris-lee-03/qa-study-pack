/* 阶段 1、2 的知识点内容。
 * 每个知识点下面 res 是「分开的小节」：一节视频一条链接、一条自己的进度；
 * k: video（要看） / doc（查阅） / practice（动手练） / skip（明确不看）
 */
'use strict';

Object.assign(CURRICULUM, {

  's1:0': {
    title: 'Java 基础语法与数组',
    res: [
      { k: 'video', tag: '必看', name: '尚硅谷宋红康 Java 入门：语法 + 数组', bv: 'BV1Kb411W75N', est: 60, note: '倍速，直接跳到语法和数组两章', start: '从第 031 集 HelloWorld 开始（001–030 集是计算机基础理论，可跳过；装 JDK 看 028–030 集）；基础语法加数组共 170 多集；实操要先学到 Scanner（092、093 集）、for 循环（106–112 集）、一维数组（138–141 集）' },
      { k: 'practice', tag: '练习', name: 'how2j 在线练习：跟着练', url: 'https://how2j.cn/', note: '在线练，跑通再往下走' },
      { k: 'practice', tag: '练习', name: '廖雪峰 Java 教程示例代码：照着敲一遍', url: 'https://www.liaoxuefeng.com/wiki/1252599548343744', note: '示例代码直接敲，别只看；敲完改个数值再跑一次' },
      { k: 'skip', tag: '跳过', name: 'GUI、网络编程、反射深度、NIO、完整 Java8 新特性（Lambda 了解即可）' },
    ],
    quiz: [
      { q: 'int[] a = new int[3]; 之后 a[0] 的值是什么？', o: ['0', 'null', '随机值', '编译报错'], a: 0, why: '数组元素有默认值：int 是 0，引用类型才是 null。' },
      { q: '下面哪个是合法的 Java 变量名？', o: ['2name', 'my-name', 'myName', '_name1'], a: 2, why: '不能数字开头、不能带减号。' },
      { q: 'for (int i = 0; i < 3; i++) 循环体执行几次？', o: ['2 次', '3 次', '4 次', '死循环'], a: 1, why: 'i 从 0 到 2，共 3 次。' },
      { q: '想立刻跳出整个循环用哪个关键字？', o: ['continue', 'break', 'goto', 'exit'], a: 1, why: 'break 跳出循环；continue 只跳过本次。' },
      { q: 'int 和 Integer 的区别是？', o: ['没区别', 'int 是基本类型（默认 0），Integer 是包装类（默认 null）', 'Integer 更快', 'int 不能做参数'], a: 1, why: '包装类可以为 null，集合里只能用包装类。' },
    ],
    practice: {
      task: '写一个命令行小程序：从控制台读 5 个整数，输出最大值、最小值、平均值（保留两位小数）。',
      accept: [
        '能编译运行，输入任意 5 个数都能出结果',
        '输入 3 5 1 9 2，最大 9、最小 1、平均 4.00',
        '保留两位小数用 System.out.printf("%.2f", 平均值)，课程里没有专门讲这一集，卡住了查廖雪峰',
        '代码提交到 Gitee，README 写清怎么运行',
      ],
    },
  },

  's1:1': {
    title: '面向对象（封装/继承/多态/抽象/接口）',
    res: [
      { k: 'video', tag: '必看', name: '尚硅谷 Java 入门：面向对象章节', bv: 'BV1Kb411W75N', est: 90, note: '同一个视频，跳到面向对象那一章；这一章要多敲几遍', start: '从第 175 集开始' },
      { k: 'practice', tag: '练习', name: '廖雪峰 Java 教程示例代码（面向对象）：照着敲一遍', url: 'https://www.liaoxuefeng.com/wiki/1252599548343744', note: '示例代码直接敲，别只看' },
    ],
    quiz: [
      { q: '接口里的普通方法默认是什么修饰符？', o: ['private', 'public abstract', 'protected final', 'static'], a: 1, why: '接口方法默认 public abstract；JDK8 之后才有 default 方法。' },
      { q: '父类引用指向子类对象，调用被子类重写的方法，执行的是哪个？', o: ['父类的实现', '子类的实现', '取决于变量类型', '编译报错'], a: 1, why: '多态：运行时看对象实际类型。' },
      { q: '抽象类能不能直接 new？', o: ['能', '不能', '只有含抽象方法时不能', '加 final 就能'], a: 1, why: '抽象类只能被继承。' },
      { q: '重载和重写的区别是？', o: ['同一个意思', '重载是同名不同参数（同一个类），重写是子类改父类实现', '重载发生在子类', '重写要求参数不同'], a: 1, why: '重载看参数列表，重写看继承关系。' },
      { q: '接口和抽象类怎么选？', o: ['随便', '要定义"是什么"用抽象类，要定义"能做什么"用接口', '接口更快', '抽象类不能被继承'], a: 1, why: '单继承多实现，接口更适合描述能力约定。' },
      { q: '子类构造方法里第一行默认会调用什么？', o: ['this()', 'super()', '什么也不调', 'main()'], a: 1, why: '默认调用父类无参构造；父类没有无参构造时必须显式 super(参数)。' },
    ],
    practice: {
      task: '定义抽象类 Animal（含抽象方法 eat()），写 Dog、Cat 两个子类，用 List<Animal> 装 3 个不同对象并统一调用 eat()。',
      accept: [
        '用到了多态，代码里没有 if-else 判断具体类型',
        '再加一个 Bird 子类时，主流程代码不用改',
        '能口头说清封装、继承、多态各解决了什么问题',
      ],
    },
  },

  's1:2': {
    title: '集合框架（ArrayList / HashMap 重点）',
    res: [
      { k: 'video', tag: '必看', name: '尚硅谷 Java 入门：集合章节（List / Map）', bv: 'BV1Kb411W75N', est: 120, note: '同一视频跳集合章；ArrayList 和 HashMap 各看两遍', start: '从第 513 集开始' },
      { k: 'practice', tag: '练习', name: '廖雪峰 Java 示例代码（集合）：照着敲一遍', url: 'https://www.liaoxuefeng.com/wiki/1252599548343744', note: '示例代码直接敲，别只看' },
    ],
    quiz: [
      { q: 'HashMap 的 key 可以是 null 吗？', o: ['可以，且只能有一个', '可以，可以有多个', '不可以', '只有 JDK8 以后可以'], a: 0, why: 'HashMap 允许一个 null key，多个会互相覆盖。' },
      { q: 'ArrayList 按下标 get(i) 的时间复杂度是？', o: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], a: 0, why: '数组结构随机访问 O(1)；LinkedList 按下标取是 O(n)。' },
      { q: '用 for-each 遍历 HashMap 的同时调用 map.remove()，会怎样？', o: ['正常删除', '抛 ConcurrentModificationException', '静默失败', '只删掉一半'], a: 1, why: '遍历中改结构会抛并发修改异常，要用 Iterator.remove() 或 removeIf。' },
      { q: '需要"按插入顺序遍历"的 Map，用哪个实现？', o: ['HashMap', 'LinkedHashMap', 'TreeMap', 'Hashtable'], a: 1, why: 'LinkedHashMap 保持插入顺序；TreeMap 按 key 排序。' },
      { q: 'ArrayList 和 LinkedList 怎么选？', o: ['永远 ArrayList', '查得多用 ArrayList，频繁在中间增删用 LinkedList', '永远 LinkedList', '看心情'], a: 1, why: 'ArrayList 随机访问快、中间插入要挪元素；LinkedList 正好相反。' },
      { q: 'HashSet 是怎么保证不重复的？', o: ['遍历比较', '靠元素的 hashCode + equals', '靠排序', '靠索引'], a: 1, why: '先算 hash 定位，再用 equals 比较，所以自定义对象要重写这两个方法。' },
    ],
    practice: {
      task: '用 HashMap 统计一段英文文本里每个单词出现的次数，按次数从高到低输出前 10 个（次数相同按单词字母序）。',
      accept: [
        '大小写和标点处理过（Hello, 和 hello 算一个词）',
        '空字符串输入不报错，输出"没有单词"',
        '排序逻辑自己写的（Comparator 或 Stream 都行）',
        '把输入和输出结果贴在 README 里',
      ],
    },
  },

  's1:3': {
    title: '异常处理与常用类',
    res: [
      { k: 'video', tag: '必看', name: '尚硅谷 Java 入门：异常 + 常用类章节', bv: 'BV1Kb411W75N', est: 60, note: '同一视频跳异常章；String、包装类、日期类扫一遍就行', start: '从第 369 集开始' },
      { k: 'practice', tag: '练习', name: '廖雪峰 Java 示例代码（异常）：照着敲一遍', url: 'https://www.liaoxuefeng.com/wiki/1252599548343744', note: '示例代码直接敲，别只看' },
    ],
    quiz: [
      { q: 'finally 块什么时候执行？', o: ['只有正常结束时', '只有抛异常时', '无论是否抛异常都执行（除非 JVM 直接退出）', '从来不执行'], a: 2, why: 'finally 用来放释放资源这类必须执行的代码。' },
      { q: '受检异常（checked exception）必须怎么处理？', o: ['可以不管', '必须捕获或者用 throws 声明抛出', '只能在 main 里抛', '必须用 finally'], a: 1, why: 'IOException 这类编译期就要求你处理。' },
      { q: '下面哪个是运行时异常？', o: ['IOException', 'SQLException', 'NullPointerException', 'ClassNotFoundException'], a: 2, why: '空指针、数组越界、类型转换都是运行时异常。' },
      { q: 'try-with-resources 的好处是？', o: ['写起来短', '自动关闭资源，不用手写 finally', '能吞掉异常', '提升性能'], a: 1, why: '实现 AutoCloseable 的资源会在代码块结束时自动关闭。' },
      { q: 'String 和 StringBuilder 的区别？', o: ['没区别', 'String 不可变，频繁拼接用 StringBuilder', 'StringBuilder 线程安全', 'String 更快'], a: 1, why: '循环里拼接字符串要用 StringBuilder，否则每次都新建对象。' },
    ],
    practice: {
      task: '写一个方法统计文本文件的行数；文件不存在时程序不能崩，要打印一句人话。',
      accept: [
        '用了 try-catch-finally 或 try-with-resources',
        '故意传一个不存在的路径跑过一次，输出是那句话而不是堆栈',
        '把"文件存在"和"文件不存在"两种输出都贴出来',
      ],
    },
  },

  's1:4': {
    title: 'IO（只学概念）',
    res: [
      { k: 'video', tag: '必看', name: '尚硅谷 Java 入门：IO 流（只看到缓冲流）', bv: 'BV1Kb411W75N', est: 45, note: '看完 FileReader/BufferedReader 就够了', start: '从第 583 集《IO流概述与流的分类》开始（579-582 集是每天一考和复习，可跳过）' },
      { k: 'skip', tag: '跳过', name: 'NIO、Netty、序列化框架、文件锁' },
    ],
    quiz: [
      { q: '读文本文件推荐用哪个？', o: ['FileInputStream 逐字节读', 'BufferedReader', 'RandomAccessFile', 'DataInputStream'], a: 1, why: '带缓冲的字符流一次读一行，代码短、效率高。' },
      { q: '字符流和字节流的区别是？', o: ['没区别', '字符流按编码处理文本，字节流按原始字节', '字节流只能读图片', '字符流更快'], a: 1, why: '文本用字符流避免乱码，二进制文件用字节流。' },
      { q: '写文件时中文乱码，最可能的原因是？', o: ['磁盘坏了', '读写两端编码不一致', '没用 finally', '文件太大'], a: 1, why: '统一指定 UTF-8，两端一致就不会乱码。' },
    ],
    practice: {
      task: '把控制台输入的多行文字存成 UTF-8 文件，再读回来打印出来。',
      accept: ['中文不乱码', '文件确实生成在指定路径', '把输入内容和读回来的内容都贴出来'],
    },
  },

  's1:5': {
    title: '多线程（只学概念）',
    res: [
      { k: 'video', tag: '必看', name: '尚硅谷 Java 入门：多线程基础（Thread / Runnable / sleep）', bv: 'BV1Kb411W75N', est: 45, note: '只看基础那几集', start: '从第 413 集《章节概述_程序进程线程的概念》开始（404-412 集是 IDEA 的安装和设置，装过就跳过）' },
      { k: 'skip', tag: '跳过', name: 'JUC 全套、AQS、锁源码、线程池源码、并发容器' },
    ],
    quiz: [
      { q: '启动一个新线程应该调用哪个方法？', o: ['run()', 'start()', 'exec()', 'begin()'], a: 1, why: '调用 run() 只是普通方法调用，还在当前线程里跑。' },
      { q: 'Thread.sleep(1000) 会让当前线程？', o: ['结束', '暂停约 1 秒，让出 CPU', '变成守护线程', '锁住对象'], a: 1, why: 'sleep 只是暂停，醒来继续执行。' },
      { q: '两个线程同时对同一个 int 变量 i++，结果可能偏小，原因是？', o: ['CPU 坏了', 'i++ 不是原子操作，读-改-写可能交错', 'int 太小', '必须用 long'], a: 1, why: '这是竞态条件，本阶段知道有这回事即可。' },
      { q: 'synchronized 关键字的作用是什么？', o: ['给方法或代码块加锁，同一时间只允许一个线程进入', '让线程休眠', '提高程序运行速度', '让变量立刻对所有线程可见'], a: 0, why: 'synchronized 保证同一时间只有一个线程执行被锁的代码块，防止多个线程同时改共享数据。' },
      { q: 'volatile 关键字的作用是什么？', o: ['保证变量的可见性，修改后其他线程能立即看到', '保证操作的原子性', '给变量加锁', '让变量变成常量'], a: 0, why: 'volatile 保证一个线程修改变量后，其他线程立刻能看到新值，但不保证复合操作的原子性。' },
      { q: '线程池的作用是什么？', o: ['复用线程，减少频繁创建和销毁线程的开销', '让程序只用一个线程', '加快单个线程的执行速度', '替代 synchronized'], a: 0, why: '线程池提前创建一批线程复用，避免每次任务都创建、销毁线程的开销。' },
      { q: 'join() 方法的作用是什么？', o: ['等待该线程执行完，当前线程才继续', '立即结束该线程', '让线程休眠指定时间', '启动线程池'], a: 0, why: 't.join() 会让当前线程等 t 执行完再往下走，常用于主线程等子线程跑完。' },
    ],
    practice: {
      task: '开两个线程各打印 1 到 5，观察输出顺序。',
      accept: [
        '用了 Thread 或 Runnable 至少一种写法',
        '能解释为什么两次运行的输出顺序可能不一样',
        '把一次实际输出贴出来',
      ],
    },
  },

  's1:6': {
    title: 'Git',
    res: [
      { k: 'doc', tag: '必看', name: '廖雪峰 Git 教程（主文档）', url: 'https://www.liaoxuefeng.com/wiki/896043488296544', note: '边看边敲：每学一个命令就在自己的仓库里跑一遍，别只看' },
      { k: 'video', tag: '查阅', name: '尚硅谷 Git 入门', search: '尚硅谷 Git 入门 教程', est: 120, note: '只看前 2 小时：init/add/commit/push/简单分支', start: '搜到课程后从第一课正课内容开始，跳过导读和资料介绍' },
      { k: 'skip', tag: '跳过', name: 'Git Flow 复杂分支模型、rebase 高阶、submodule、hook 脚本' },
    ],
    quiz: [
      { q: '把本地提交推送到远端用哪个命令？', o: ['git commit', 'git push', 'git pull', 'git add'], a: 1, why: 'add 进暂存区、commit 存本地、push 推远端。' },
      { q: '改完文件还没 git add，直接 git commit 会怎样？', o: ['照样提交', '这些改动不会被提交', '报错退出', '自动 add'], a: 1, why: 'commit 只提交暂存区里的内容。' },
      { q: '想看当前改动了哪些文件，用哪个？', o: ['git status', 'git log', 'git branch', 'git remote'], a: 0, why: 'git status 看工作区状态；git log 看历史。' },
    ],
    practice: {
      task: '新建一个仓库，提交 3 次有意义的 commit（信息写清做了什么，不许写 update），建一个分支改点东西再合并回主分支。',
      accept: [
        'Gitee 上能看到 3 条提交记录和分支',
        '提交信息能让别人看懂你做了什么',
        '能说清 add / commit / push / branch / merge 各自干了什么',
      ],
    },
  },

  's1:7': {
    title: 'Maven',
    res: [
      { k: 'video', tag: '必看', name: '尚硅谷 Maven 基础', search: '尚硅谷 Maven 基础 教程', est: 60, start: '搜到课程后从第一课正课内容开始，跳过导读和资料介绍' },
      { k: 'doc', tag: '查阅', name: 'how2j Maven 速查', url: 'https://how2j.cn/k/maven/maven-tutorial/1088.html', note: '照着敲一遍，别只看' },
      { k: 'skip', tag: '跳过', name: '自定义插件开发、私服搭建、多模块聚合深度配置' },
    ],
    quiz: [
      { q: 'pom.xml 里的 <dependency> 表示什么？', o: ['项目依赖的第三方库', '项目的启动类', '数据库连接', '编译插件'], a: 0, why: '一个 dependency 就是一个依赖坐标（groupId + artifactId + version）。' },
      { q: 'Maven 默认把下载的依赖放在哪？', o: ['项目里的 lib 目录', '本地仓库 ~/.m2/repository', 'C:\\Windows', '随 jar 一起打包'], a: 1, why: '本地仓库缓存依赖，下载不下来先看这里和镜像配置。' },
      { q: 'mvn clean package 做了什么？', o: ['只编译', '先清理再编译打包', '只跑测试', '发布到中央仓库'], a: 1, why: 'clean 删 target，package 编译+测试+打包。' },
      { q: 'dependency 的 scope 一般什么时候用 test？', o: ['总是', '只有测试代码用到、打包不需要带上的依赖（比如 junit）', '生产环境用', '没用'], a: 1, why: 'scope 控制依赖在哪些阶段可见、是否传递。' },
    ],
    practice: {
      task: '用 Maven 建一个项目，加一个第三方依赖（比如 fastjson2 或 junit），写个 main 方法用一下它。',
      accept: ['mvn clean package 能成功', 'target 目录下生成了 jar', '把命令输出的最后几行贴出来'],
    },
  },

  's1:8': {
    title: '简历初版',
    res: [
      { k: 'doc', tag: '必看', name: '简历写作要点：一页纸、写项目不写课程、每个项目写清技术栈和结果', note: '先写一版，不用完美，11 月 30 日前完成初稿，之后每周改一次' },
      { k: 'skip', tag: '跳过', name: '花里胡哨的模板、写满两页、堆砌课程名' },
    ],
    check: [
      '一页纸，不超过一页',
      '写了 2–3 个项目（学生信息管理、图书管理后端、接口自动化），每个项目写清技术栈和做了什么',
      '技能栏只写真的会用的（Java / MySQL / SpringBoot / 接口自动化）',
      '11 月 30 日前完成初稿，之后每周改一次',
    ],
    practice: {
      task: '按上面清单写一版简历，导出 PDF。',
      accept: ['一页纸 PDF', '项目部分能说清每个项目做了什么、用了什么技术', '找同学或老师看一遍，改一版'],
    },
  },

  's2:0': {
    title: 'MySQL 基础与多表查询',
    res: [
      { k: 'video', tag: '必看', name: '尚硅谷 MySQL 基础（建表 / DML / 多表查询 / 索引概念 / 事务）', bv: 'BV12b411K7Zu', est: 180, note: '倍速跳着看：建表 → 增删改查 → 多表 join → 事务与隔离级别', start: '从第 003 集开始（装数据库看 007、009、010 集）' },
      { k: 'practice', tag: '练习', name: 'SQLBolt：在线练 SQL（交互式，一节一节做）', url: 'https://sqlbolt.com/' },
      { k: 'doc', tag: '查阅', name: '菜鸟教程 MySQL（语法速查）', url: 'https://www.runoob.com/mysql/mysql-tutorial.html' },
      { k: 'skip', tag: '跳过', name: '主从复制、分库分表、存储过程、深度调优、MVCC 源码' },
    ],
    quiz: [
      { q: '要查每个部门的平均工资，并且只显示平均工资大于 10000 的部门，正确的写法是？', o: ['WHERE AVG(sal) > 10000 GROUP BY dept', 'GROUP BY dept HAVING AVG(sal) > 10000', 'ORDER BY AVG(sal) > 10000', 'LIMIT 10000'], a: 1, why: '聚合结果要用 HAVING 过滤；WHERE 在分组前生效。' },
      { q: '写 SQL 时怎么做能防注入？', o: ['拼接字符串', '用预编译参数（PreparedStatement / #{}）', '把引号转义', '限制输入长度'], a: 1, why: '参数化查询把 SQL 与数据分开。' },
      { q: '主键的作用是？', o: ['加速所有查询', '唯一标识一行，不能重复也不能为 NULL', '自动排序', '必须叫 id'], a: 1, why: '非空 + 唯一。' },
      { q: 'left join 和 inner join 的区别？', o: ['没区别', 'left join 保留左表所有行；inner join 只留匹配上的', 'left join 更快', 'inner join 不能带 where'], a: 1, why: '查"从没下过单的用户"就要用 left join + IS NULL。' },
      { q: '联合索引 (a, b, c) 上，where b = 1 能用上索引吗？', o: ['能', '不能（最左前缀原则：跳过了 a）', '看数据库版本', '必须加 force index'], a: 1, why: '最左前缀：从最左列开始连续匹配才能用上。' },
      { q: 'explain 结果里 type 是 ALL 说明什么？', o: ['用了主键', '全表扫描，通常需要加索引', '用了索引覆盖', '查询很快'], a: 1, why: 'ALL 是最差的一档，看到它就要想想索引。' },
    ],
    practice: {
      task: '建 users 和 orders 两张表（各插 3 条以上数据），写 4 条查询：①某用户的全部订单 ②按用户汇总订单总金额 ③金额最大的前 3 单 ④从没下过单的用户。',
      accept: [
        '4 条 SQL 都能跑出结果，不是空表',
        '第 ④ 条用了 left join + IS NULL',
        '至少对一条 SQL 跑过 explain，能说出用没用上索引',
        '把 4 条 SQL 和结果一起贴在 README 里',
      ],
    },
  },

  's2:1': {
    title: 'HTTP 与接口基础',
    res: [
      { k: 'doc', tag: '必看', name: 'MDN：HTTP 基础（方法、请求头、状态码）', url: 'https://developer.mozilla.org/zh-CN/docs/Web/HTTP', note: '纯概念类：每天只看 10 分钟，看完立刻用 Postman 调一次验证' },
      { k: 'doc', tag: '练习', name: 'Postman 官方入门文档（边看边调）', url: 'https://learning.postman.com/docs/getting-started/introduction/' },
      { k: 'skip', tag: '跳过', name: 'HTTP/2、HTTP/3 协议细节、TCP 三次握手深度、HTTPS 证书原理' },
    ],
    quiz: [
      { q: '状态码 200 / 404 / 500 分别表示？', o: ['成功 / 找不到 / 服务器内部错误', '成功 / 服务器错误 / 找不到', '重定向 / 找不到 / 成功', '都是错误码'], a: 0, why: '2xx 成功、4xx 客户端问题、5xx 服务端问题。' },
      { q: 'GET 和 POST 的一个实际区别是？', o: ['GET 不能带参数', 'GET 参数在 URL 上，POST 参数在请求体里', 'POST 只能传 JSON', 'GET 没有响应体'], a: 1, why: '两者都能带参数，位置不同。' },
      { q: '请求头 Content-Type: application/json 表示？', o: ['响应是 JSON', '请求体是 JSON 格式', '只接受 JSON 响应', '要压缩'], a: 1, why: '它描述请求体的格式；期望的响应格式用 Accept。' },
      { q: '401 和 403 的区别是？', o: ['没区别', '401 是没认证（没登录/token 无效），403 是认证了但没权限', '401 是权限问题', '403 是服务器错误'], a: 1, why: '接口测试里这两个最容易被混。' },
    ],
    practice: {
      task: '用 Postman 或 curl 调通一个带 JSON 请求体的 POST 接口，把请求头、请求体、状态码、响应体都记录下来。',
      accept: [
        '至少调通一个 POST（自己的 SpringBoot 接口或公开测试接口都行）',
        '能逐个说出你用的每个请求头是干什么的',
        '把请求和响应贴在 README 里',
      ],
    },
  },

  's2:2': {
    title: 'SpringBoot 写接口',
    res: [
      { k: 'video', tag: '必看', name: '黑马程序员 SpringBoot2 全套（只做图书管理案例）', bv: 'BV19K4y1L7MT', est: 180, note: '别从头看到尾，跟着写一版就够', start: '从第 5 集开始' },
      { k: 'doc', tag: '查阅', name: 'SpringBoot 官方指南', url: 'https://spring.io/guides', note: '官方文档当工具书：只查配置和注解的写法，不用从头看到尾' },
      { k: 'skip', tag: '跳过', name: 'Spring 源码、自动装配深度原理、安全框架、全局异常（后期再加）' },
    ],
    quiz: [
      { q: '@RestController 的作用是？', o: ['把返回值当响应体返回', '启动项目', '扫描数据库', '配置端口'], a: 0, why: '等于 @Controller + @ResponseBody。' },
      { q: '接口路径写成 /book/{id}，方法里怎么拿到 id？', o: ['@RequestParam', '@PathVariable', '@RequestBody', '直接写 id 参数名'], a: 1, why: '路径变量用 @PathVariable；查询串参数用 @RequestParam。' },
      { q: '@RequestBody 是用来接收什么的？', o: ['URL 参数', '请求体（通常是 JSON）', '请求头', '上传的文件'], a: 1, why: 'POST/PUT 的 JSON body 用它反序列化成对象。' },
      { q: '想改服务端口，改哪里？', o: ['main 方法参数', 'application.yml 里的 server.port', 'pom.xml', '必须改代码'], a: 1, why: '配置文件里 server.port=8081 即可。' },
      { q: '接口返回对象时，SpringBoot 默认怎么变成 JSON？', o: ['手写转换', '靠 Jackson 自动序列化', '靠数据库', '靠浏览器'], a: 1, why: '所以实体类的 getter 不能少，否则字段可能不输出。' },
    ],
    practice: {
      task: '起一个 SpringBoot 项目，写两个接口：GET /book/{id} 返回一本书，POST /book 收 JSON 并返回新增结果。',
      accept: ['项目能启动，端口能访问', '两个接口都用 Postman 调通，响应是 JSON', '把请求和响应贴在 README 里'],
    },
  },

  's2:3': {
    title: 'MyBatis 做 CRUD',
    res: [
      { k: 'video', tag: '必看', name: '黑马 SpringBoot2：MyBatis / Mapper 部分', bv: 'BV19K4y1L7MT', est: 90, note: '同一个视频，跳到 MyBatis 整合那几集', start: '从第 63 集开始（第 60 集是数据库连接基础）' },
      { k: 'doc', tag: '查阅', name: 'MyBatis 中文文档', url: 'https://mybatis.net.cn/', note: '官方中文文档原地址已返回 404，改用 MyBatis 中文网（已验证能打开）；当工具书用：只查配置和注解的写法，不用从头看到尾' },
    ],
    quiz: [
      { q: '#{} 和 ${} 的区别是？', o: ['没区别', '#{} 是预编译占位符（防注入），${} 是字符串拼接', '${} 更安全', '#{} 只能用于数字'], a: 1, why: '能用 #{} 就别用 ${}。' },
      { q: 'Mapper 接口和 XML 怎么对应起来？', o: ['文件名相同就行', 'namespace 写接口全限定名，语句 id 写方法名', '方法名随便写', '必须在同一个包'], a: 1, why: 'namespace + id 是 MyBatis 找到语句的唯一依据。' },
      { q: '数据库字段名是 user_name，实体属性是 userName，查询结果为空，最可能的原因？', o: ['数据库没数据', '没配驼峰映射或没用别名/resultMap', '主键没设', '必须用 ${}'], a: 1, why: '开启 map-underscore-to-camel-case 或写别名即可。' },
    ],
    practice: {
      task: '用 MyBatis 完成图书的增删改查，其中查询要带一个条件（比如按书名模糊查）。',
      accept: [
        '数据真的落库了（用 SQL 客户端或命令行查过）',
        '增、删、改、查各调通一次，贴出结果',
        '至少一条查询用了动态 SQL 或参数映射',
      ],
    },
  },

  's2:4': {
    title: 'Postman 调接口 + 项目参考',
    res: [
      { k: 'doc', tag: '必看', name: 'Postman 官方入门：Collection / 环境变量 / Tests', url: 'https://learning.postman.com/docs/getting-started/introduction/' },
      { k: 'practice', tag: '参考', name: 'Gitee 极简图书管理后端（只看 backend 目录结构，别复制代码）', url: 'https://gitee.com/Bobo0915/library_management_system' },
    ],
    quiz: [
      { q: 'Postman 里把一组相关请求放在一起，这个容器叫？', o: ['Collection', 'Workspace', 'Environment', 'Folder'], a: 0, why: 'Collection 可以整体运行（Runner）。' },
      { q: '多个请求要复用一个 token，应该怎么做？', o: ['每个请求手打一遍', '存成环境变量，用 {{token}} 引用', '写在 URL 里', '用 Tests 脚本改代码'], a: 1, why: '环境变量是 Postman 最常用的参数化手段。' },
      { q: '想断言响应状态码是 200，写在哪？', o: ['Pre-request Script', 'Tests 里 pm.response.to.have.status(200)', 'Headers 里', '不能断言'], a: 1, why: 'Tests 里的脚本在收到响应后执行。' },
    ],
    practice: {
      task: '建一个 Collection，放 5 个接口请求 + 2 条断言 + 1 个环境变量，用 Runner 一次跑完。',
      accept: ['5 个请求里有 1 个用到了环境变量', '断言至少有状态码和某个字段值两条', '把 Runner 的结果（全绿）贴出来'],
    },
  },

  's2:5': {
    title: 'SQL 多表查询与数据校验',
    res: [
      { k: 'video', tag: '必看', name: '尚硅谷 MySQL 基础：多表查询章节', bv: 'BV12b411K7Zu', note: '同一视频跳多表查询那几集', start: '从第 069 集开始（连接查询 069–086 集，分页查询 095 集）' },
      { k: 'practice', tag: '练习', name: 'SQLBolt：多表查询练习', url: 'https://sqlbolt.com/' },
      { k: 'skip', tag: '跳过', name: '存储过程、触发器、深度调优' },
    ],
    check: [
      '能写 inner join / left join，知道两者的区别',
      '能写 GROUP BY + HAVING 的聚合查询',
      '能写子查询（比如查出订单金额最大的用户）',
      '接口返回数据后，能用 SQL 直接查库校验数据真的写进去了',
    ],
    practice: {
      task: '针对图书管理后端：新增一本图书后，用 SQL 查库确认数据真的写进去了；再写一条多表联查，查出每本书的借阅次数。',
      accept: ['SQL 校验步骤写进用例或 README', '多表联查能跑出结果', '能说清 left join 和 inner join 在这里的区别'],
    },
  },

});
