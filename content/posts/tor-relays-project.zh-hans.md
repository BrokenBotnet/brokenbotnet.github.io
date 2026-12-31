---
title: "回报曾经的帮助：构建我一直想要的 Tor 中继工具体系"
seo_title: "我为什么构建 Tor Guard Relay"
date: 2025-11-01
lastmod: 2026-12-18T22:13:00+09:00
description: "Tor 如何帮助年少的我突破互联网访问限制，以及这一经历怎样最终促成了 tor-guard-relay 和 Shinobi Relays 网络。"
summary: "曾经，在普通连接无法访问互联网时，Tor 为我打开了另一条路。多年以后，我创建 tor-guard-relay，以网桥、公开中继和透明的基础设施回报这份帮助。"
image: "images/posts/tor-relays-project/cover.jpg"
image_alt: "一位坐在 CRT 显示器前的读者，看着一根发光线缆从屏幕上的洋葱延伸出来，在夕阳下穿过城市"
thumbnail: "images/posts/tor-relays-project/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "privacy", "open-source", "docker", "self-hosting"]
toc: true
pinned: true
---

{{< release-update page="posts/v2.2.1" label="Tor Guard Relay v2.2.1 已发布" >}}搭载 Tor 0.4.9.15+，采用经过验证的上游源码构建。相关指南说明了升级期间如何保留中继身份和配置。{{< /release-update >}}

在我明白 Tor 也是一种基础设施之前很久，我就已经是它的用户了。

{{< post-figure src="images/posts/tor-relays-project/cover.jpg" alt="一位坐在 CRT 显示器前的读者，看着发光线缆从屏幕上的洋葱延伸出来，在夕阳下穿过城市" class="post-figure--wide" >}}
{{< /post-figure >}}

我至今每天都会使用 Tor Browser。运营中继并没有改变我作为用户与 Tor 的关系，却让我更加了解每次建立线路背后的人与系统。

我年纪还小的时候，由于政府施加的限制，互联网的某些部分通过普通网络连接是无法访问的。Tor 给我提供了另一条道路。它不是某种理论上的隐私工具，也不是安全指南中的一张示意图；它确实帮我获取到了原本无法接触的信息。

在这些限制下成长的经历，也塑造了我心中隐私和安全的意义。隐私不是为了隐藏什么，而是意味着人能自由地阅读、学习和探索，不必接受没有必要的审视，不必由别人决定哪些东西可以看。安全则让这种自由变得可靠。它让我可以相信，保护网络连接的工具不会在不知情的情况下暴露依赖它的人。早在它们成为技术兴趣之前，就已经是我个人所珍视的价值了。

有时，Tor 本身也无法正常连接。遇到这种情况，我学会了[向 Tor Project 申请网桥](https://bridges.torproject.org/)，然后再试一次。当时我并不在乎网桥和可插拔传输之间有什么区别，只知道直接连接失败了，网桥给了我另一条路。

后来我才明白，Tor Browser 里那个不起眼的小改动背后发生了什么。网桥是一种不像普通中继那样公开列出的入口，这让审查者更难依据公开名单封锁所有地址。不过，降低地址的可见性只是问题的一部分。审查者还可以检查连接本身，尝试辨认 Tor 流量的特征。

此时，可插拔传输就派上用场了。它们改变连接在网络上的表现形式，让别人更难将其识别为 Tor。obfs4 让流量看起来像随机数据，并抵抗通过主动探测发现网桥的尝试。WebTunnel 让 Tor 连接看起来像访问普通网站的 HTTPS 流量。Snowflake 通过由志愿者运营的短生命周期代理访问 Tor，让连接更像一次视频通话，而 meek 则让连接看起来像通过云服务商或 CDN 普通访问某个大型网站。不同网络和国家的审查方式不同，所以这些机制采用了不同思路；在一个地方有效的方法，换个地方就可能被封锁。[^tor-circumvention]

这些方法都无法让审查消失。它们让选择性封锁更加困难、成本更高，尤其是在封锁伪装连接也会干扰正常互联网使用的情况下。对我来说，结果要简单得多：网桥可以让原本受阻的连接变得可用。它无声地证明，世界上某个地方的一位志愿者，愿意为一群可能永远不会见面的人留下一条通路。

连接成功后，我有时会打开 Tor Browser 中所访问网站的线路显示，顺着第一台中继、中间的线路，一直看到最后负责访问目的地的出口。起初，那不过是屏幕上的中继名称、国家和一条条线。后来才明白，每条线背后都有运营者贡献的带宽、服务器、维护、费用和所承担的风险。

这个显示展示的是通向公共互联网的线路。洋葱服务线路则不同，它们始终留在 Tor 网络内部，不使用出口中继。

这件事一直留在我心里。我能访问互联网，是因为有一群相信开放互联网值得支持的志愿者。他们的工作让我明白，隐私和安全无法仅靠原则维持，还需要有人愿意建设、运营、维护和捍卫背后的基础设施。

我也想回报这份帮助。我想为面对同类封锁的人运营网桥，以 Guard 和中间中继增强每条线路背后的网络，也运营愿意承担最后一跳责任的出口中继。不是为了徽章，也不是为了庞大的节点数量，而是因为这些角色曾经让别人的访问成为可能，其中也包括我自己。

愿望先于容器而存在。容器只是我最终让它变得可行的方式。

2025年11月，我[宣布](https://web.archive.org/web/20260717145712/https://infosec.exchange/@r3bo0tbx1/115473541878451693)了 tor-guard-relay 的第一个版本，重点关注几个实际目标：一条命令、可预期的配置、有用的诊断工具，以及能在 Raspberry Pi 到普通 VPS 等设备上运行的镜像。

到2026年6月我[发布 v2.0.0](https://github.com/r3bo0tbx1/tor-guard-relay/releases/tag/v2.0.0)时，项目已经发展为一个能够运行 Guard、中间中继、出口中继及 obfs4 网桥的统一容器，有六项运维工具、多架构构建、自动化发布和安全维护、部署模板，以及一套分散在多个服务商和国家的真实网络。

这就是一个我从小依赖的工具，怎样成为我能够为下一个需要它的人提供的基础设施的故事。

## 隐私不需要理由

我从来不接受用“我没什么可隐瞒的”来回答监控问题。这句话从一个错误的前提出发：隐私仿佛只存在于掩盖罪责的场合。Privacy Guides 将两者区分得很清楚：“不应该把隐私与保密混为一谈。”[^privacy-guides] 我们上厕所时会关门，尽管大家都知道那个房间是干什么的。关门不是有不当行为的证据，而是一条边界。能够自己选择这条边界，是为人的一部分。

Daniel Solove 解释了为什么这种论证站不住脚：它把隐私缩减为监控能否查出犯罪的问题，却忽略了数据聚合、滥用、错误、威吓，以及受监视会如何改变合法行为。[^solove] 联合国同样警告，即便只是通信可能被截获，也会对表达自由与结社自由产生寒蝉效应。[^un-privacy] Bruce Schneier 则直截了当地把这种政治抉择表述为自由与控制之间的选择。[^schneier]

匿名本身并不可疑，也并非法律之外的行为。在 *McIntyre v. Ohio Elections Commission* 一案中，美国最高法院将匿名描述为免受多数人报复的一种保护。[^mcintyre] 《联邦党人文集》曾使用 Publius 作为署名发表，而《世界人权宣言》第12条保护个人不受对隐私的任意干涉。[^federalist-papers][^udhr]

Tor 也属于这一传统：让普通人有空间行动、阅读与交流，不必承担不必要的暴露风险。Tor 联合创始人 Roger Dingledine 曾指出，Tor 的宗旨是保护希望遵守法律的普通人。[^tor-purpose] Edward Snowden 后来用另一项权利阐述了同样的道理：因为自己没有什么可隐瞒的而否定隐私，就像因为自己没什么要说的而否定言论自由。[^snowden]

这些都不是抽象概念。我在 {{< project-stat key="countries" >}} 个国家和地区运营网桥与公开中继。使用这些基础设施的人，可能身处公开发言、自由阅读，甚至不留下永久记录地上网都会带来后果的地方。我也使用网名而不是法定姓名进行发布。这不是欺骗，而是将我公开的工作与私人生活分隔开来的一条边界。我拿 Publius 做类比，并不是认为自己与其具有同等的重要性，而是想说明：思想与公开成果可以独立成立，而不必把背后的人也变成公众所有。

隐私与匿名不只是出了问题才去寻找的应急工具。它们是保障人们自由思考、表达、学习与组织的基础，避免有权者哪天决定这些普通行为也需要经过许可。也正因如此，运营 Tor 基础设施，对我来说与其说是管理一组服务器，不如说是维持一份我自己曾经依赖过的承诺。

## 项目现在的样子

{{< tor-project-status variant="badges" >}}

项目统计上次验证于 {{< project-stat key="verified-date" >}}：

- 最近经过验证的稳定发行版为 {{< project-stat key="release" >}}
- 单个镜像支持 Guard、中间中继、出口中继和 obfs4 网桥模式
- stable 和 edge 构建均针对 AMD64 及 ARM64 发布
- 镜像内提供九项与 BusyBox 兼容的运维工具
- Docker Hub 记录了 {{< project-stat key="docker-pulls" >}} 次拉取
- 公开资产清单涵盖分布于 {{< project-stat key="countries" >}} 个国家或地区的 {{< project-stat key="nodes" >}} 台中继与网桥

一次拉取不等于一位独立的运营者，也不等于一台活跃中继。不过，这个数字依然令人振奋：项目已经在最初促使我构建它的基础设施之外得到使用。

这些数字结合了项目的发行数据、我的维护资产清单和公开网络观测情况。它们所能证明的内容并不相同。资产清单记录计划运营的基础设施；Onionoo 和独立指标则显示公开 Tor 网络当前能够观察到的内容。

{{< post-figure src="images/posts/tor-relays-project/shinobi-relays-dashboard.png" alt="Shinobi Relays 概览，显示25个节点、15个 Tor 平台名称、12个自治系统和16个国家或地区" class="post-figure--wide" >}}
2026年12月18日的 [Shinobi Relays 仪表盘](https://relays.brokenbotnet.com/)。这份预览使用示例状态、带宽与时间值。在实时网站中，公开中继与网桥部分分别提供自己的卡片和表格视图。
{{< /post-figure >}}

## 让中继运营变得可重复

管理一台中继还比较容易。多台中继分布在不同服务商时，每一处不一致都更难忽略。

每次部署都需要能够在升级后保留的身份、经过审慎考虑的角色和出口策略、正确的端口与防火墙规则、受到保护的密钥、带宽限制、监控，以及足以诊断启动引导失败的背景信息。网桥还需要可插拔传输。运行多台公开中继还要配置家族元数据。不同的服务商带来各自不同的网络和存储行为。

随着机器日益增多，我不断重复相同的工作。小差异累积起来，文档慢慢与实际配置脱节，排查故障时，往往只有容器日志可作为起点。`tor-guard-relay` 逐渐成为部署和维护这套中继网络的一致基线。

它不会取代运营者的责任。宿主机内核、防火墙、持久化存储、备份、监控、服务商政策、滥用处理及法律背景依然由运营者负责，尤其是在运行出口中继时。

## 一个镜像，四种模式

通过 `TOR_RELAY_MODE` 选择角色：

- `guard` 或 `middle` 用于非出口公开中继
- `exit` 用于明确配置的出口中继
- `bridge` 用于采用 Lyrebird 的 obfs4 网桥

运营者可以从环境变量生成配置，也可以挂载一份完整的 `torrc`。前者消除了重复设置，后者则在内置选项不够用时保留完全的控制权。

最小的 Guard 部署如下：

```bash
docker run -d \
  --name tor-relay \
  --network host \
  --restart unless-stopped \
  -e TOR_RELAY_MODE=guard \
  -e TOR_NICKNAME=MyRelay \
  -e TOR_CONTACT_INFO="email:operator[]example.com" \
  -v tor-data:/var/lib/tor \
  r3bo0tbx1/onion-relay:latest
```

这是一个入门示例，并非完整的生产环境检查清单。[部署文档](https://github.com/r3bo0tbx1/tor-guard-relay/blob/main/docs/DEPLOYMENT.md)涵盖 Compose、Cosmos Cloud、Portainer、持久化配置、监控和多中继布局。

相同的稳定镜像也可使用 `ghcr.io/r3bo0tbx1/onion-relay:latest` 获取。需要测试 edge 镜像的运营者可以使用 `ghcr.io/r3bo0tbx1/onion-relay:edge`。

运行时镜像以 Alpine 为基础。从 v2.2.1 开始，Tor 从经过身份验证的上游发行版源码构建，并打包以匹配相应的 Alpine 基础镜像；Lyrebird 在独立的 Go 构建阶段编译。编译器与构建依赖不进入最终镜像。Tor 以非特权 `tor` 用户身份在 `tini` 下运行，数据和密钥目录采用严格的权限设置。压缩后的镜像尺寸则因架构、变体和重建而异。

12月，我用0.4.9.18 版本的更新作为示例，写了一篇[关于 Tor Source Update 如何检查每次发行版的文章]({{< relref path="posts/tor-source-update.md" lang="en" >}})。

## Tor 启动前会发生什么？

入口程序有六个清晰可见的阶段：

1. 创建并检查运行时目录。
2. 加固权限，并检测现有的 Happy Family 密钥。
3. 使用挂载的 `torrc`，或根据环境变量生成配置文件。
4. 使用 `tor --verify-config` 验证实际生效的配置。
5. 报告镜像版本、架构、中继模式和配置来源。
6. 列出可用诊断工具并启动 Tor。

通过环境变量生成的配置在写入前经过检查。中继模式、昵称、联系信息、端口和带宽值都有明确的验证。网桥运营者可以传入额外的 `OBFS4V_*` 选项，但选项名和取值都要经过检查，相应的 Tor 选项也必须在允许列表中。超出这个边界的配置需要通过挂载文件提供。

入口程序还会转发终止信号、等待 Tor 停止，并清理跟踪日志的进程。这些细节往往容易被人忽略，直至宿主机重启或更新期间需要替换容器。

## 所谓的“自愈”到底是什么？

Docker 健康检查每五分钟验证确切的 Tor 进程是否存活，并验证实际生效的 `torrc`。进程缺失，或者配置文件缺失、不可读、空白或无效，都会使检查失败；连续三次失败将使容器被标记为不健康。

> Docker 不会自动重启不健康的容器。健康检查提供的是证据。接下来会发生什么，由进程生命周期、监控系统和部署平台决定。[^docker-restart]

如果 Tor 进程退出，入口程序也随它一起退出，配置好的重启策略就可以启动一个干净的容器。如果 Tor 仍然存活，但健康检查失败，Docker 会公开这一状态，供编排系统或外部监控采取行动。

这就是项目的恢复模型：启动阶段尽快发现失败，运行阶段公布有用的状态，维持清晰的进程边界，再由部署平台执行策略。“自愈”绝不应该意味着把反复出现的故障藏在无休止的重启循环里。

## 为运营者设计的诊断工具

镜像包含九项小型运维工具：

| 命令 | 含义 |
| --- | --- |
| `status` | 便于人类阅读的本地概览，涵盖进程、启动引导、ORPort 自检、身份、配置、家族状态、错误和警告。 |
| `health` | 机器可读的 JSON 快照，包含本地进程状态及从日志提取的中继状态，供监控与自动化使用。 |
| `doctor` | 本次运行的诊断与建议的后续步骤；`--json` 提供结构化的健康评估。 |
| `config` | 验证配置、在对所有值脱敏后比较指令名，或在符合配置归属要求时应用已验证的候选文件。 |
| `refresh` | 验证生效的 `torrc`，不替换 Tor 进程地重新加载配置，并核实 PID 和进程在线时间得到保留。 |
| `fingerprint` | 中继昵称、完整指纹及 Tor Metrics 查询链接。 |
| `bridge-line` | 为网桥模式生成 obfs4 客户端连接行，以及共享指导。 |
| `gen-auth` | 用于 Nyx 的 ControlPort 密码与 `HashedControlPassword` 值。 |
| `gen-family` | 生成 Happy Family 密钥和 `FamilyId`，以及检查现有家族配置。 |

通过 `docker exec tor-relay <command>` 运行这些命令。要生成具名的 Happy Family 密钥，请运行 `docker exec tor-relay gen-family MyRelays`。

[v2.2.0 更新](/2026/10/10/v2.2.0/)引入了 `doctor` 和 `config`、本次运行实例的健康证据，以及宿主机侧的加密恢复和中继资产盘点。对应文章包含真实的 v2.2.0 部署及归档验证截图。v2.2.1 保留这些功能，并从 Tor 实际生效的配置中读取网桥与出口中继诊断信息，包括引入的文件。下方 v2.1.0 的示例和截图仍作为先前发行版的历史记录保留。

在 v2.1.0 中，`status` 会报告具体的进程运行时间、数值型错误计数，以及 Tor 经自检所记录的 ORPort 结果：

```text
$ docker exec tor-relay status
Status: RUNNING (PID: 123)
Bootstrap: 100% COMPLETE
ORPort: REACHABLE (Tor self-test)
Nickname: MyGuardRelay
Errors: 0
Uptime: 2d 14h 30m
```

监控工具能够以有效 JSON 的形式得到相同信息：

```json
{
  "status": "up",
  "pid": 123,
  "uptime": "2d 14h 30m",
  "bootstrap": 100,
  "reachable": "true",
  "errors": 0,
  "nickname": "MyGuardRelay",
  "tor_version": "0.4.9.1",
  "relay_mode": "guard",
  "build_version": "2.1.0",
  "config_source": "environment"
}
```

`reachable` 值来自 Tor 日志中的 ORPort 自检结果，并不是新发起的外部探测。数值型的 `errors` 在计数为零时依旧有效，而 `uptime` 来自正在运行的进程，不会留空。

`refresh` 命令为已经写入生效 `torrc` 的编辑提供带有保护措施的重新加载功能：

```bash
docker exec tor-relay refresh
```

发送信号前，它先发现实际生效的配置，再执行 `tor --verify-config`。配置有效时，向确切的 Tor PID 发送 `SIGHUP`。随后核实 PID 和进程启动时间均未变化，以证明 Tor 重新加载了配置，又没有丢失累计在线时间。配置无效则在发送信号前遭到拒绝，正在运行的中继会继续使用现有配置。环境变量的改动仍然需要重新创建容器，因为这些值是在启动阶段写入配置文件的。

JSON 报告包括进程状态、在线时间、启动引导百分比、Tor 日志中记录的 ORPort 自检状态、错误计数、昵称、指纹、Tor 版本、中继模式、镜像构建版本和配置来源。这些是本地运维证据，而不是对已公布 ORPort 进行的一次新外部探测。最后两个字段很重要，因为“这是什么镜像？”和“配置来自哪里？”是事故响应需要回答的问题，而不是无关紧要的元数据。

{{< post-figure src="images/posts/tor-relays-project/onion-relay-operations.png" alt="Nyx 显示 ShinobiKenshin 的带宽和共识标志，下方为 JSON 健康输出以及便于人类阅读的状态概览" class="post-figure--wide" >}}
从三个运维视角观察 [ShinobiKenshin](https://metrics.1aeo.com/relay/64CE119D87F0A28F31D74280FB9675D880CA4BFA/)：Nyx 显示实时带宽和共识标志，而 `health` 和 `status` 则分别提供机器可读和运营者易于阅读的中继状态。
{{< /post-figure >}}

对于 obfs4 网桥，`bridge-line` 读取生成的传输状态，产生客户端连接行及共享指导。它将地址、端口、指纹、证书和传输参数等信息组合成运营者可以验证并私下分发的内容。

{{< post-figure src="images/posts/tor-relays-project/obfs4-bridge-line.png" alt="Kage-Bridge 的 bridge-line 输出，其中地址、端口、指纹和证书均已脱敏，之后附有私下共享说明" >}}
Kage-Bridge 脱敏后的 `bridge-line` 结果。该命令将地址、端口、指纹、obfs4 证书与传输参数组装成 Tor Browser 的客户端连接行，然后输出私下分享的指导。
{{< /post-figure >}}

## 不再重复维护指纹列表的中继家族

Tor 的 Happy Families 设计取代了那个脆弱的流程：把每台中继的指纹复制进其他所有中继的 `MyFamily` 列表。运营者创建家族密钥，获取 base64 编码的 `FamilyId`，再让每台参与中继都具备这一可验证的家族身份。

项目通过 `gen-family` 支持生成和检查密钥、自动检测密钥，以及基于 Tor 要求的43字符无填充 base64 格式验证 `TOR_FAMILY_ID`。在 Tor 迁移期间，传统的 `MyFamily` 仍有必要保留。[详尽的迁移指南](/2026/03/02/happy-families/)说明了如何分发共享密钥、配置 `FamilyId`、保留 `MyFamily` 并验证已公布的家族证书。[^family-id-guide]

## 测试与发布自动化

仓库包含 Docker CLI、Compose、Cosmos Cloud、Portainer、多中继部署、出口中继说明及 Nyx 监控的示例。测试与发布镜像所用的检查同样在这个仓库中。

发布镜像之前，验证工作流会：

- 使用 Hadolint 检查 Dockerfile，并强制处理 ShellCheck 警告。
- 验证源码版本锁定、文档、部署模板及回归测试。
- 为 AMD64 和 ARM64 构建 stable、edge 候选镜像并执行行为验收检查。
- 确认 Tor 版本、诊断工具、源码来源、构建元数据及文件属主。
- 检查传输组件依赖，并根据经过审查的安全策略扫描候选镜像。

发布任务会晋升实际通过完整验证矩阵的候选镜像。BuildKit 附加来源证明和 SBOM；GitHub 发行版则包含两个变体的可下载 CycloneDX 和 SPDX 清单。稳定镜像每周使用刷新的软件包重建一次，edge 更频繁重建。定时重建和 `source_tag` 为空的手动重建，使用已捕获的 `main` 提交，归入最近发布版本的镜像命名空间。显式指定 `source_tag` 便会选择原始标签源码。记录的源码提交标识实际构建内容，重建绝不会移动 Git 发行版标签。

镜像仓库维护会保护当前 AMD64/ARM64 镜像依赖关系图和经审查的部署、回滚身份。移除已经被替代的镜像，还需要经过公开通知期、最新且完整的部署保护措施和保持不变的清理计划。单纯的盘点运行成功，并不能证明任何内容已被删除。

发布镜像只是一项发行工作中的一部分。真正让长期安全运维成为可能的，是测试、来源证明、升级途径，以及明确定义的故障行为。

## 从容器走向真实网络

[Shinobi Relays](https://relays.brokenbotnet.com/) 是我所运营基础设施的公开视图。当前资产清单包含 {{< project-stat key="bridges" >}} 个 obfs4 网桥和 {{< project-stat key="public-relays" >}} 台公开中继，分布在 {{< project-stat key="countries" >}} 个国家或地区、{{< project-stat key="autonomous-systems" >}} 个自治系统及 {{< project-stat key="platforms" >}} 类操作系统家族中。仪表盘列出 {{< project-stat key="ipv6-enabled" >}} 台配置了 IPv6 的中继和网桥。要核实这些网络路径是否仍能从外部访问，需要公开的 Onionoo 数据和私有网桥监控。

[Shinobi Relays 源码](https://github.com/r3bo0tbx1/shinobi-relays)刻意不引入任何依赖。中继卡片、总数、筛选器及分布概览都由一个数据数组渲染，而不是从多个手动同步的部分生成。

配置意图与观测状态分开保留。一台机器不会仅因为配置写了 `guard` 就以正在运行的 Guard 展示；在线状态、共识标志、首次和最后一次观测时间来自 Tor 的 Onionoo 服务。只有网络本身能够确认网络目前看到的东西。

在这里，多样性比纯粹的实例数量更重要。集中在同一服务商、司法管辖区或操作系统上的二十台中继，会共享同样的故障域。我们的目标是当其中某个故障域出现问题时，基础设施仍然有用。

## 独立验证

中继网络也有独立的 [1AEO 指标页面](https://web.archive.org/web/20260717141247/https://metrics.1aeo.com/relays.brokenbotnet.com/)。它使用 Tor 数据检查公开中继，而不是信任我的资产清单。报告验证 AROI 和 CIISS v3 联系记录、家族证明、地理与网络多样性、平台、在线时间以及测量的带宽。

2026年7月17日的数据快照里，1AEO 观测到并成功验证了全部十六台公开中继。八个网桥则是有意缺失的，因为网桥不会列在公开共识中。

{{< post-figure src="images/posts/tor-relays-project/1aeo-independent-validation.png" alt="1AEO 联系信息与网络概览，验证 relays.brokenbotnet.com 分布在十五个地区的全部十六台公开中继" class="post-figure--wide" >}}
2026年7月17日捕获的 1AEO 视图验证了完整的公开中继集合。我的仪表盘记录预期运营的基础设施，Onionoo 与 1AEO 则展示公开 Tor 网络能够验证的内容。
{{< /post-figure >}}

这种证据仍有局限性。公开指标无法验证私有网桥的可达性、备份质量、服务商独立性，也无法确定两个使用不同品牌的服务是否共享上游控制平面。

## 实际运营教会了我什么

运行这个项目改变了我关注的问题：

- **不健康状态不会修复问题。** Docker 报告健康检查失败，却不会自动重启容器。仍然需要运营者、监控系统或编排系统决定后续行动。
- **配置来源很重要。** 挂载文件与根据环境变量生成的配置可能表面上完全一样，直到不再相同那天。运营者应该能够判断哪条路径产生了当前运行状态。
- **声明的角色不是共识标志。** 配置为 Guard 候选的中继，只有获得目录权威指派的标志后，才是实际运行的 Guard。
- **中继网络的多样性胜过规模。** 服务商、网络、司法管辖区、平台与地址族都是运维依赖。
- **自动化应留下证据。** 测试、镜像来源证明、SBOM、发行说明及公开网络数据，比单纯一个显示成功的发布任务更有用。

下一阶段并不是加入所有可能的配置项，而是更严谨的监控、更少的元数据漂移、更安全的升级、更清晰的运维反馈，以及始终与镜像实际功能一致的文档。

源码、部署指南、模板及问题追踪器都在 [tor-guard-relay](https://github.com/r3bo0tbx1/tor-guard-relay) 仓库中。它所支撑的基础设施可通过 Shinobi Relays，以及独立的 1AEO 观察。

Tor 需要更多容量，但容量本身并不是目标。真正重要的是多样化的基础设施得到谨慎、透明且长期的运营。

## 参考资料

[^privacy-guides]: Privacy Guides，[“Why Privacy Matters”](https://web.archive.org/web/20260716061824/https://www.privacyguides.org/en/basics/why-privacy-matters/)。
[^solove]: Daniel J. Solove，[“Why Privacy Matters Even if You Have ‘Nothing to Hide’”](https://web.archive.org/web/20260704211435/https://www.chronicle.com/article/why-privacy-matters-even-if-you-have-nothing-to-hide/)，*The Chronicle of Higher Education*。
[^un-privacy]: 联合国人权理事会，[“The Right to Privacy in the Digital Age”](https://web.archive.org/web/20260504060931/https://www.ohchr.org/sites/default/files/HRBodies/HRC/RegularSessions/Session27/Documents/A.HRC.27.37_en.pdf)，A/HRC/27/37。
[^schneier]: Bruce Schneier，[“Q&A with Bruce Schneier”](https://web.archive.org/web/20230605025904/https://www.schneier.com/news/archives/2009/02/qa_with_bruce_schnei_1.html)。
[^mcintyre]: 美国最高法院，[ *McIntyre v. Ohio Elections Commission*, 514 U.S. 334 (1995)](https://web.archive.org/web/20260630123542/https://supreme.justia.com/cases/federal/us/514/334/)。
[^federalist-papers]: 美国国会图书馆，[“Federalist Papers: Primary Documents in American History”](https://web.archive.org/web/20260422063417/https://guides.loc.gov/federalist-papers)。
[^udhr]: 联合国，[“Universal Declaration of Human Rights, Article 12”](https://web.archive.org/web/20260713200629/https://www.un.org/en/about-us/universal-declaration-of-human-rights#article-12)。
[^tor-purpose]: Roger Dingledine，[“Re: Tor and the National Security Letters”](https://archive.torproject.org/websites/lists.torproject.org/pipermail/tor-talk/2005-February/005029.html)，Tor Project 邮件列表归档。
[^snowden]: The Guardian，[“Edward Snowden: NSA Reform in the US Is Only the Beginning”](https://web.archive.org/web/20260425013735/https://www.theguardian.com/us-news/2015/may/22/edward-snowden-nsa-reform)。
[^tor-circumvention]: Tor Project，[“Unblocking Tor”](https://support.torproject.org/tor-browser/circumvention/unblocking-tor/)。
[^docker-restart]: Docker，[“Start Containers Automatically”](https://web.archive.org/web/20260706103641/https://docs.docker.com/engine/containers/start-containers-automatically/)。
[^family-id-guide]: Tor Project，[“Relay Family IDs”](https://web.archive.org/web/20260515152914/https://community.torproject.org/relay/setup/post-install/family-ids/)。
