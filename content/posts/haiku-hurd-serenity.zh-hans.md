---
title: "在 Haiku、GNU/Hurd 与 SerenityOS 上运行 Tor 中继"
seo_title: "在 Haiku、GNU/Hurd 与 SerenityOS 上运行 Tor 中继"
date: 2026-12-13T15:15:00+09:00
lastmod: 2026-12-18T22:13:00+09:00
description: "圣地亚哥、墨西哥城和圣保罗的三台 Tor 中继。如何找到阻塞的工作线程管道、恢复 Hurd 测试，以及将 Midori 迁移到 SerenityOS。"
summary: "在 Haiku 上，Tor 启动引导完成了100%，却不再有响应。在 Hurd 上，SSH 不再响应，Tor 却继续运行。后来，我又尝试了 SerenityOS。"
image: "images/posts/haiku-hurd-serenity/cover.jpg"
image_alt: "一只神鹰掠过洋葱形的月亮，下方三台终端分别显示 Haiku 树叶、牛羚和 SerenityOS 的 Ladyball"
thumbnail: "images/posts/haiku-hurd-serenity/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "Haiku", "GNU/Hurd", "SerenityOS", "operations"]
toc: true
draft: false
---

我同时打开了两个终端。Haiku 机器上的 Tor 刚刚输出了 `Bootstrapped 100% (done): Done`。在另一台 Debian 机器上，我能分别通过 IPv4 和 IPv6 连接中继，接着却只能坐在那里等待 TLS 握手，直到超时。

几天后，在 GNU/Hurd 上碰到的情况恰恰相反。我甚至无法通过 SSH 登录，查看 Tor 是否还在运行。结果它自己跑完了整项测试，并把结果都保存在磁盘上了。

{{< post-figure src="images/posts/haiku-hurd-serenity/cover.jpg" alt="一只神鹰飞过山坡上的三台终端，上面分别显示 Haiku 的树叶、牛羚和 SerenityOS 的 Ladyball" class="post-figure--wide" >}}
圣地亚哥的 [Kondoru](https://metrics.1aeo.com/relay/CFF616271A0DD35972178EAADA4EEB7BAD46FB57/)、墨西哥城的 [Saboten](https://metrics.1aeo.com/relay/BE4BC9C6B08AA3124D1ABFA2B1DBE08755D8719B/)，以及圣保罗的 [Midori](https://metrics.1aeo.com/relay/01DBD999270E5F730AF584BAA89E8328E0F3947F/)。右边的是 Katalin Kult 创作的 [Ladyball](https://man.serenityos.org/man1/Applications/About.html)，SerenityOS 对阴阳图案的一种演绎。
{{< /post-figure >}}

此前，我已经[在 Linux、BSD 家族和 SunOS 上运行了 Tor]({{< relref path="posts/linux-bsd-sunos.md" lang="en" >}})。我想看看，如果换掉它底下的网络协议栈，会出现哪些故障。

## Haiku · ShinobiKondoru

[Kondoru][kondoru] 的名字源自安第斯神鹰。有一阵子，我对它更加熟悉的却是三个数字：**14、45 和 100**。

启动引导进行到14%时，Tor 正在与中继协商握手。我用 `fcntl` 显式设置了非阻塞模式。到45%时，我有一份缓存的共识文件，但 Tor 想获取的9,551份微描述符一份都没有。禁用 Libevent 的 `poll` 后端后，全新客户端终于完成了启动引导。我在后续构建里保留了这个变通方案，所以无法确定其他修复完成后，它是否仍然有必要。

接下来便是100%的问题了。远程 TLS 客户端明明已发出了 ClientHello，Tor 为什么不读取呢？

### 空管道和正数错误码

我在 `strace` 里反复看到同一个操作：尝试从管道读取32字节，每次都返回“Operation would block”。这就是 Tor 工作线程用来唤醒主线程的管道。

我之前忽略的是错误码的正负号。在这个 Haiku 构建版本中，`EAGAIN` 本身已经是负数。返回 `-errno` 反而会使它变成正数。对负责排空管道的循环来说，正数意味着成功读到了一些字节，于是它又试着从空管道中读取。

我修正了这条路径上的错误处理逻辑。下一次运行时，Tor 用了十秒就到达100%。三秒后，两个 ORPort 自检均已通过。Debian 机器分别通过两种地址族完成了 TLS 1.3 握手。

我在 Kondoru 上从源码构建了 Tor。如果你使用 HaikuPorts，ClaireNET 的 [Ali](https://claire.shoryuken.me/) 提交了 [POSIX errno 修复](https://github.com/haikuports/haikuports/pull/15111)。感谢 OscarL 和 Begasus 的审查和合并。

Haiku 的权限隔离能力有限。我在服务商端使用默认拒绝的防火墙，将管理访问限定在一台受信任的主机上，并让 Tor 以独立账号运行。我也检查文件完整性，将加密备份保存在机器之外。不过，我依旧把这台中继视作实验性中继。

## GNU/Hurd · ShinobiSaboten

[Saboten][saboten] 原本是一台 FreeBSD 中继。我想保留现有 VPS、两个地址和指纹。最初，我在同一台机器上创建了一个内存为512 MB 的 QEMU 客户机，并使用一个临时身份。客户机只有一个模拟 CPU。就连让它在负载之下保持时钟同步，我也费了一些工夫。

在一个流量很少的测试端口上运行没有问题。开放中继平时使用的端口，就必须处理那些已经知道 Saboten 在哪里的对等节点。在后来的一次实验中，我停止了 FreeBSD 上的 Tor，在客户机中加载原有中继身份，但没有启用描述符发布。两项公开地址可达性检查都通过了。随后，SSH 检查开始超时。

### 客户机停止后读取结果

我事先安排客户机把每次健康检查的结果写入磁盘。恢复到 FreeBSD 后，我没有再次启动客户机，而是直接读取了已停止的客户机磁盘。

| 保存的观测项目 | 结果 |
| --- | ---: |
| 已完成的健康检查次数 | 21 |
| 客户机内经过的时间 | 916 秒 |
| Tor 读取计数器的增量 | 20,165,364 字节 |
| Tor 写入计数器的增量 | 16,448,801 字节 |

在最后一次采样时，两个计数器仍在增加。Tor 通过了15分钟的测试，SSH 倒像是擅自给自己放了半天假。我仍然需要一种可靠的方式来管理客户机和正常关机。

[ClaireIS](https://metrics.1aeo.com/relay/1DFB48002708ED6C539D383B17FBCE5927C2BFC0/) 在 Onionoo 上已经报告为 `GNU`，于是我[在 tor-relays 邮件列表中向 Ali 请教](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/K37RGBC57CPLGGXRJDIZSXUGITTEFP4Y/)这个部署。我还提了一句，自己需要再找个理由晚上继续读套接字代码。Ali 很配合地给了我[四个补丁](https://github.com/ClaireNET-relays/Hurd/)。

其中两个引起了我的注意。一个提高了 pfinet 原本为4,096条的 IPv4 路由缓存上限；另一个改变了对等方在 `accept()` 之前重置连接时所返回的错误。遇到 `ENOTCONN` 时，Tor 可能会因为一条被放弃的连接而关闭监听器。

VirtIO 相关的工作让我能够在 VPS 上直接尝试 Debian GNU/Hurd。在此过程中，我差点错过一个 IPv6 缺陷。实验环境里的一条静态邻居表项可以让流量通过，却没有实际测试组播邻居发现。我修复了网卡驱动的组播注册逻辑，并清空邻居缓存重新测试。

12月11日，Saboten 从磁盘启动了 GNU/Hurd。我检查了原有密钥，分别通过两个地址从外部测试中继，并启用发布。四个目录权威提供了包含 `Tor 0.4.9.18 on GNU` 的新描述符。我再次重启，确认它可以自行恢复运行。

## SerenityOS · ShinobiMidori

[Midori][midori] 原本在圣保罗运行 DragonFlyBSD。我从 [Ali 为中继流量规模所做的优化工作](https://github.com/ali-raheem/serenity/tree/91a4a542b30a3f753c7243583c393cfd2388316c) 开始，在本地演练了迁移。我想知道，能不能依旧只用原来的一核 CPU 和 1 GB 内存跑起来。

第一个无法访问的东西是网关。

### 三十次 ARP 请求

我在本地虚拟机里复现了故障。在网卡接收回调安装之前，帧就可能已经抵达。它们进入队列，却没有相应增加待处理数据包计数。我数了30次 ARP 请求，没有任何 IPv4 流量。

我调整了驱动处理早期抵达的帧的方式，并清理了未处理完的请求。下一次本地运行，ARP 交换之后六毫秒就看到了 IPv4 流量。这已经足够让我在不碰 DragonFly 磁盘的情况下，尝试在 VPS 上再次进行内存启动。

### 两个端口都有响应，传输却停了

我在一个私有 Tor 网络里建立了一份 Midori 的副本。一个客户端使用它作为 IPv4 中间中继，另一个则经 IPv6 将它作为第一跳。两个客户端都反复下载同一个512 KiB 的文件，并检查它的 SHA-256 校验和。

IPv6 一侧在328次传输后停住了，但两个监听器对探测仍有响应。

我将延迟 ACK 定时器从500 ms 缩短为20 ms，并调整了协议栈统计报文段的方式。重新运行时，两个客户端分别完成了563次和545次传输。也就是在私有网络上大约五分钟内传输了554 MiB、且经过校验的数据。我不会把这些数字作为公开网络上的带宽估计。

### 从实时镜像到磁盘

我先从 VPS 分离实时镜像，确认 DragonFly 依旧返回原有指纹。随后，磁盘版系统暴露出一个在内存启动试验中从未出现过的启动崩溃。把保存启动模式的操作提前到内核启动阶段，便修好了它。我用临时身份演练了两次磁盘启动。

实际迁移时，我保留了快照和加密备份，中继密钥没有放到 ISO 里。停止旧服务之后，我先对照备份检查身份，再进行安装。现在，Midori 已经在分离 ISO 的情况下从磁盘启动 SerenityOS，SystemServer 会以 Tor 自己的账号启动 Tor。

{{< post-figure src="images/posts/haiku-hurd-serenity/midori-bootstrap.jpg" alt="Midori 的 SerenityOS 控制台显示两项 ORPort 可达性检查，以及 Tor 启动引导达到100%" class="post-figure--terminal" >}}
2026年12月13日，UTC。两个 ORPort 自检于04:15:53通过。Tor 于04:16:10完成启动引导。
{{< /post-figure >}}

我从外部连接了中继，分别检查 Tor 经两个地址返回的身份证书。两者都与我在 DragonFly 上记录的指纹一致。tor26 和 gabelmoo 两个目录权威提供了相同的已签名[服务器描述符](https://spec.torproject.org/dir-spec/server-descriptor-format.html)。其中的平台行显示 `Tor 0.4.9.18 on SerenityOS`。

### 启动引导完成以后

04:00 UTC 的共识仍然指向 Midori 的 DragonFlyBSD 描述符。我再次分别向 tor26 和 gabelmoo 查询，发现两者提供的06:00共识里都没有 Midori 的指纹。

[1AEO 运营者页面](https://web.archive.org/web/20261213062956/https://metrics.1aeo.com/relays.brokenbotnet.com/)在06:15 UTC 更新时，显示 Midori 正在 **SerenityOS** 上运行（**UP**）。06:43，我又试了两个地址。两边的 TCP 都在大约400 ms 后连接成功，但我等了30秒，两个地址都未完成 TLS 握手。

后来，Midori 又出现在共识中了。想起 Kondoru，这种超时感觉挺熟悉，不过我不知道两者是不是同一个原因。

## 十种操作系统

两次迁移中，Saboten 和 Midori 都保留了各自的指纹。[Kaimon](https://metrics.1aeo.com/relay/0EEE0B1EED5E35E1E3F2575CD0AFF160925FA63F/) 仍运行 FreeBSD，[Okami](https://metrics.1aeo.com/relay/38FF19F5014E110F196D4AEB81189B375EDA4530/) 仍运行 DragonFlyBSD。因此，在不增加机器的情况下，中继网络的操作系统由八种增至十种。

{{< post-figure src="images/posts/haiku-hurd-serenity/os-polyglots-top-three-2026-12-13.png" alt="1AEO 的 OS Polyglots 表中，以十种操作系统、九台非 Linux 中继排名第一" class="post-figure--terminal" >}}
2026年12月13日，[1AEO](https://web.archive.org/web/20261213062826/https://metrics.1aeo.com/misc/aroi-leaderboards#platform_breadth) 称我为 *Polyglot Legend*。不过，我重启 Tor 之前，还是会翻翻自己的笔记。
{{< /post-figure >}}

{{< post-figure src="images/posts/haiku-hurd-serenity/diversity-top-three-2026-12-13.png" alt="Diversity All-Rounders 排名第一，满分100分获得88分，并取得 Diversity Legend 称号" class="post-figure--terminal" >}}
[2026年12月13日](https://web.archive.org/web/20261213062956/https://metrics.1aeo.com/relays.brokenbotnet.com/)，1AEO 统计到17台公开中继，分布在16个国家或地区及12个自治系统中。我将[12月18日的表格与7月排名一起保留]({{< relref path="posts/linux-bsd-sunos.md" lang="en" >}}#how-the-fleet-has-changed)。
{{< /post-figure >}}

{{< post-figure src="images/posts/haiku-hurd-serenity/non-linux-top-three-2026-12-18.png" alt="2026年12月18日的 1AEO Non-Linux Powerhouses。Shinobi Relays 有14台中继被归为非 Linux，排名第三。" class="post-figure--terminal" >}}
五天后，1AEO 将我们列为 Non-Linux Powerhouses 第三名。Kaede 有了自己的那只蝉时，我写下了[为什么这个数字从九变成十四]({{< relref path="posts/shinobi-utsusemi.md" lang="en" >}}#where-the-cicada-turned-up-next)。
{{< /post-figure >}}

我会留着那个512 KiB 文件，等下一次迁移中继时继续用。如果当时只做了端口检查，我就完全错过 IPv6 传输停滞的问题了。

如果这些笔记帮助你成功运行了中继，我很想听听你试过什么。也欢迎[捐助]({{< relref "donate.md" >}})，所有捐助都用于维持这些中继在线所需的服务器和带宽。

[kondoru]: https://metrics.1aeo.com/relay/CFF616271A0DD35972178EAADA4EEB7BAD46FB57/
[saboten]: https://metrics.1aeo.com/relay/BE4BC9C6B08AA3124D1ABFA2B1DBE08755D8719B/
[midori]: https://metrics.1aeo.com/relay/01DBD999270E5F730AF584BAA89E8328E0F3947F/
