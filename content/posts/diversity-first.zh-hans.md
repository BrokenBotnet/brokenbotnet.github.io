---
title: "为什么中继多样性比节点数量更重要"
seo_title: "为什么 Tor 中继多样性比节点数量更重要"
date: 2026-05-22
lastmod: 2026-12-18T22:13:00+09:00
description: "为什么服务商、自治系统、司法管辖区、操作系统和地址族比令人印象深刻的中继数量更重要。"
summary: "共享同一故障域的二十台中继，并不能提供一组规模更小、却分布于真正独立的网络和平台上的中继所具备的韧性。"
image: "images/posts/diversity-first/cover.jpg"
image_alt: "三座不同岛屿上的灯塔在风暴中照亮海面"
thumbnail: "images/posts/diversity-first/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "diversity", "networking", "infrastructure"]
toc: true
draft: false
---

节点数量一目了然，也很容易让人朝错误的方向优化。

仪表盘上显示24台中继和网桥，看起来比12台更强大。但如果规模较大的中继网络集中在同一个服务商、自治系统、司法管辖区、操作系统，或者某个可能同时面临故障的管理流程上，这样的对比就没有太大意义。

容量和多样性是两个不同的属性。处在覆盖不足的网络中的中继，只有在稳定、安全、可达、能够承载有效流量的前提下，才能增强韧性。一个新奇的地理位置弥补不了中继不可靠的问题。

{{< post-figure src="images/posts/diversity-first/cover.jpg" alt="三座不同岛屿上的灯塔在风暴中照亮海面" class="post-figure--wide" >}}
单纯的节点数量可能掩盖集中化。多样性让中继分散在独立的网络、地区、系统和运营者之间。
{{< /post-figure >}}

## 服务商的名字不是网络本身

两家主机服务商可能通过同一个自治系统路由。经销商可能有不同的销售网站，底层却是同一套上游基础设施。位于不同城市的服务器也可能依赖相同的控制平面、账单账号、DNS 服务商、自动化凭据、监控服务，甚至运营者的同一台电脑。

所以，服务商多样性还需要结合网络多样性进行核实。增加一台中继之前，我想知道：

- 哪个自治系统宣告该地址？
- 服务商是不是经销商？
- 服务器的物理位置在哪里，受哪个司法管辖区的法律约束？
- 该网络是否已经承载了较大比例的 Tor 容量？
- 服务商是否明确允许预期的中继角色？
- IPv6 是原生的、通过隧道提供的，还是根本不支持？

Tor Project 建议选择主机时考虑自治系统和国家的多样性，也建议有合理替代方案时避开已经比较集中的网络。[^tor-diversity]

我会核实这些信息，而不是相信服务商的品牌名称。Relay Search 和 Onionoo 会显示公开中继的地址、自治系统、标志、首次观测时间和观测到的状态。服务商的所有权和经销关系还得另行核实。最后得到的应该是一张依赖关系图，而不只是一串公司名。

## 地理分布不只是国旗

一个国家标签可能掩盖多项依赖关系。服务器可能在另一个司法管辖区计费，由其他地区的公司管理，或通过不同地区的上游网络联网。

尽管如此，地理分散仍然有价值。区域性停机、路由事件、自然灾害、法律命令和服务商政策变化，不会同等地影响所有地点。重点不是收集旗帜，而是避免整个中继网络因为某个地区或监管机构的变化就消失。

## 操作系统的多样性是有代价的

Tor Project 的同一份指导还指出，BSD 等非 Linux 系统能够增加平台多样性。这不代表每个运营者都应该只为了统计数字就部署自己不熟悉的系统。

只有运营者能够维护这些系统时，平台多样性才有价值。每种系统都有自己的一套：

- 软件包或源码构建途径。
- 服务管理器。
- 权限与用户模型。
- 防火墙语法。
- 数据目录约定。
- 升级和回滚流程。
- 重启后的故障表现。

一台无人好好维护的 BSD 中继，比不上一台精心维护的 Linux 中继。多样性还必须包含运维能力。

## 地址族的多样性不只是勾选一项

IPv6 可以减少对 IPv4 路径的依赖，但前提是它能经受真实运维场景中的考验。如果配置好的地址在重启后消失，带来的就不是韧性，而是更多脆弱性。

对每台中继，我会记录 IPv6 是原生还是隧道、如何恢复，以及 Tor 能否公布并访问预定的 ORPort。目前 Shinobi Relays 列出了 {{< project-stat key="ipv6-enabled" >}} 台配置了 IPv6 的中继和网桥，但真正有用的指标，是维护和故障之后仍能正常访问多少台。

## 不同角色不应该共享所有依赖

网桥、中间中继、Guard 候选节点和出口中继面临的暴露程度不同。

使用已经与公开中继关联的地址公布网桥，会损害网桥对于受审查用户的作用。出口中继面临的服务商政策和滥用处理压力，中间中继并不面临。如果所有角色都集中在一个账号或服务商下，整个中继网络就会有共同的管理故障点。

因此，角色多样性也需要依赖多样性。仅仅在其他方面完全一致的基础设施上运行不同 Tor 模式，是不够的。

## 配置状态和观测状态分别衡量

资产清单能统计配置好的内容。Onionoo 和共识文件显示的是网络实际观测到的情况。两种视角互不取代。

我通过资产清单记录归属、预期角色、操作系统、地区以及恢复信息；通过网络数据观察可达性、标志、首次和最后一次观测时间、共识状态。这样就不会只凭配置文件宣称某个角色正在运行。

有用的多样性报告应当回答：

1. 网络看到多少台活跃的公开中继？
2. 有多少网桥是有意不出现在这一视图中的？
3. 哪些服务商和自治系统是共用的？
4. 哪些操作系统和服务模型是共用的？
5. 哪些中继依赖同一个账号、隧道或维护流程？
6. 哪台中继的损失会使独一无二的地区、角色或平台消失？

{{< post-figure src="images/posts/diversity-first/aroi-diversity-all-rounders.png" alt="AROI Diversity All-Rounders 表中，relays.brokenbotnet.com 以覆盖15个国家、6种操作系统和11个自治系统位列第一" class="post-figure--wide" >}}
2026年7月中旬的 [AROI 快照](https://web.archive.org/web/20260717142108/https://metrics.1aeo.com/misc/aroi-leaderboards.html#most_diverse)中，Shinobi Relays 在综合地理、平台、网络和中继网络规模的多样性排名中位列第一。排名会变，但评估的这些维度比单纯的中继数量更有用。
{{< /post-figure >}}

{{< post-figure src="images/posts/diversity-first/diversity-top-three-2026-12-18.png" alt="2026年12月18日的 1AEO Diversity All-Rounders。Shinobi Relays 以覆盖16个国家、15个平台名称、12个自治系统和17台公开中继，在满分100分中获得88分、排名第一。" class="post-figure--terminal" >}}
2026年12月18日。[完整表格]({{< relref path="posts/linux-bsd-sunos.md" lang="en" >}}#how-the-fleet-has-changed)显示了前三名背后的网络之间有多大差异。
{{< /post-figure >}}

12月13日至18日，[Tor 平台名称]({{< relref path="posts/shinobi-utsusemi.md" lang="en" >}})从十种增加到了十五种。我的分数却仍是88。如果某个上游网络在星期五中断，受到影响的中继和上星期日可能受影响的是同一批。这才是我寻找下一个主机时在意的问题。

Tor 对运营者的要求还提出了全网层面的限制：单个运营者应避免控制超过出口总容量的20%或共识总权重的10%。[^operator-expectations] Shinobi Relays 距这些阈值还很远，不过它们提醒了我：除了服务商和平台的集中化，运营者的集中化也同样重要。

## 多样性不能证明什么？

- 不同的国家不保证上游路由不同。
- 不同的服务商品牌不保证母公司或控制平面不同。
- 不同的自治系统不保证账单、DNS、自动化或监控彼此独立。
- 如果一枚泄露的凭据能修改所有主机，不同的操作系统也无济于事。
- 更少见的地区无法弥补系统不稳定、带宽不足或维护不力的问题。

## 一个更好的问题

我不会只问自己“还可以再加多少台中继？”，而是问“还可以消除哪个共同依赖？”

有时候，答案是另一个国家。有时候是另一个自治系统、一家提供原生 IPv6 的服务商、一个非 Linux 平台，或一套独立的运维流程。有时候，正确的做法是完善现有中继的监控与备份。

单纯的节点数量仍值得公布，不过应该把它看作资产总数，而非评分。真正强大的中继网络，是在某个服务商、路由、平台或司法管辖区发生故障时，仍能为用户提供服务的那一个。

## 参考资料

[^tor-diversity]: Tor Project，[“Technical Considerations: AS/Location Diversity and Choosing an Operating System”](https://web.archive.org/web/20260520034931/https://community.torproject.org/relay/technical-considerations/)。
[^operator-expectations]: Tor Project，[“Expectations for Relay Operators”](https://web.archive.org/web/20260529215252/https://community.torproject.org/policies/relays/expectations-for-relay-operators/)。

- Tor Project，[“Relay Search”](https://web.archive.org/web/20260707162626/https://metrics.torproject.org/rs.html)
- Tor Project，[“Onionoo Protocol”](https://web.archive.org/web/20260710132722/https://metrics.torproject.org/onionoo.html)
