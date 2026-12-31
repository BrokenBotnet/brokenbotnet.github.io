---
title: "运营 Tor 出口中继需要承担的责任"
seo_title: "运营 Tor 出口中继的实际责任"
date: 2025-12-15
lastmod: 2026-10-30
description: "当中继成为通向公共互联网的最后一跳时，服务商许可、出口策略、滥用处理和 DNS 都会发生什么变化。"
summary: "出口中继贡献的容量具有独特价值，但它也成为目的地所看到的地址。运营出口中继需要透明度、服务商支持、审慎的策略以及明确的滥用处理流程。"
image: "images/posts/running-tor-exit/cover.jpg"
image_alt: "一列青绿色列车驶出隧道，行驶在阳光下的海滨高架桥上"
thumbnail: "images/posts/running-tor-exit/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "exit-relay", "operations", "abuse-handling", "privacy"]
toc: true
draft: false
---

{{< release-update page="posts/v2.2.1" label="Tor Guard Relay v2.2.1 已发布" >}}搭载 Tor 0.4.9.15+ 和目录请求防御机制。升级指南介绍了如何重新创建容器，同时保留出口中继身份。下方的策略和截图来自原始部署。{{< /release-update >}}

中间中继在其他中继之间转发加密的 Tor 流量。Exit（出口中继）有所不同：它是从 Tor 网络通向公共互联网目的地的最后一跳。

目的地看到的是出口中继的地址，而不是用户的地址。这是该角色提供的隐私属性，也是运营者责任的来源。投诉、自动封锁以及关于流量的询问，都会找上出口地址。

运营出口中继并不只是修改一项配置。

{{< post-figure src="images/posts/running-tor-exit/cover.jpg" alt="一列青绿色列车驶出隧道，行驶在阳光下的海滨高架桥上" class="post-figure--wide" >}}
出口中继位于 Tor 用户与公共互联网之间的边界，汇集了技术策略、服务商关系、滥用处理和可靠性等问题。
{{< /post-figure >}}

## 首先取得服务商同意

如果服务商禁止出口流量，或者收到第一份投诉就关闭账号，再便宜的服务器也没用。

部署之前，我希望明确以下几点：

- 服务商是否明确允许 Tor 出口中继？
- 收到滥用报告后会进行转发，而不是直接终止账号吗？
- 能否通过反向 DNS 将这个地址标明为 Tor 出口？
- 服务器能否使用独占的地址？
- 服务商是否明白，运营者并不是所转发流量的来源？
- 服务器、服务商和运营者分别受哪些司法管辖区约束？

Tor 的法律 FAQ 建议告知 ISP，并公开、透明地说明这一角色。[^legal-faq] 服务商支持是设计的一部分，而不是等到部署后才考虑的手续。

## 将出口中继与个人服务分离

Tor Project 建议出口中继使用独立的服务器与地址。[^exit-setup] 我不希望自己的个人邮箱、网站、管理流量或其他无关基础设施，与外部目的地认作 Tor 流量来源的地址共用。

这种隔离既便于说明情况，也有助于限制问题的影响范围。反向 DNS、可以提供的 WHOIS 信息、出口中继说明及联系记录，都能一致地描述同一个用途。

主机名应该让出口角色一目了然，但不应冒充 Tor Project 所拥有的机器。像 `tor-exit` 这样明确信息的 PTR 记录，有助于调查者在升级投诉之前理解这个地址的用途。

## 我刻意采用有选择的出口策略

出口策略定义中继能够承载哪些目的端口的连接。这不是一段装饰性的配置，而是公开说明运营者愿意支持什么样的流量，并准备承担哪些运维风险。

我的出口中继是 `ShinobiKenshin`，指纹为 `64CE119D87F0A28F31D74280FB9675D880CA4BFA`。其公布的出口策略和网络状态均可通过 [1AEO Metrics][shinobi-1aeo] 和 [Tor Relay Search][shinobi-tor-metrics] 查询。2026年7月13日，我对照本文核查了公开描述符。允许列表反映了实际运营出口之后，我愿意支持的服务，不是照抄到生产环境的通用策略。

策略先拒绝私有地址、回环地址、链路本地地址、中继自身拥有的地址及受到明确保护的基础设施地址，以避免出口被用于访问自身宿主机、本地网络或其他绝不应经由它访问的地址。之后才是公共互联网的允许列表：

```text
ExitPolicy accept *:20-21
ExitPolicy accept *:43
ExitPolicy accept *:53
ExitPolicy accept *:80-81
ExitPolicy accept *:443
ExitPolicy accept *:5222-5223
ExitPolicy accept *:6667-7000
ExitPolicy accept *:8008
ExitPolicy accept *:8082
ExitPolicy accept *:8332-8333
ExitPolicy accept *:8888
ExitPolicy accept *:9418
ExitPolicy accept *:18080-18081
ExitPolicy accept *:50002
ExitPolicy accept *:64738
ExitPolicy reject *:*
```

允许列表在避免不受限制的出口策略的同时，让出口不只适用于普通的网页浏览：

| 端口 | 策略所涵盖的常见用途 |
|---|---|
| `20-21`、`43`、`53` | FTP、WHOIS 以及目的端口为53的 TCP 连接 |
| `80-81`、`443`、`8008`、`8082`、`8888` | Web 及部分其他应用端口 |
| `5222-5223` | XMPP 消息通信 |
| `6667-7000` | 常见 IRC 端口及可能包含无关服务的更广泛相邻范围 |
| `8332`、`8333` | 分别是常见的 Bitcoin JSON-RPC 和对等通信端口 |
| `9418` | Git 协议 |
| `18080`、`18081` | 分别是常见的 Monero 对等通信和 RPC 端口 |
| `50002` | 使用 TLS 的 Electrum |
| `64738` | Mumble 语音通信 |

不接受 SMTP 邮件提交和 SSH 等端口。所有不在允许列表里的连接都会落入最后的 `reject *:*` 规则。这条边界减少了不必要的滥用风险，却没有把出口限制到只支持 HTTPS。端口号说明的是这些规则预期支持的服务，但仅凭端口号无法证明目的地正在运行什么应用协议。

我刻意封锁了直接发送和提交邮件的端口，包括 SMTP 的 `25` 和用于邮件提交的 `465`、`587`。最后的拒绝规则还会禁止经由 `110`、`143`、`993` 和 `995` 直接访问 POP3 和 IMAP。允许这些协议会增加垃圾邮件、凭据滥用、账号盗用尝试、邮件封锁名单以及大量服务商投诉的风险。这些风险可能威胁出口中继的长期运营，而对于仍能通过 HTTPS 安全使用网页邮箱的人来说，增加的价值很有限。我无法识别或评价任何 Tor 线路背后的个人，因此这个边界统一在端口层实施。它是为了让中继可持续运行而采取的运维决定，并非试图监视或控制个别用户。

随着中继运营的时间越来越长，我的出口策略也更加明确。Web 访问以及选定的通信、开发和对等服务仍然可用，但直接邮件协议和管理访问仍在边界之外。我通过公开描述符验证策略，因为网络公布的视图比单纯的本地文件更值得关注。

关键不是让每台出口中继都照抄我的列表。运营者面对的服务商、司法管辖区、容量和处理滥用的承受能力各不相同。经验在于：出口策略应当经过审慎选择、有明确记录、受到本地保护，并且可以通过公开中继描述符验证。

tor-guard-relay 可以通过 `TOR_EXIT_POLICY` 表达同一模式，让容器部署使用明确的逗号分隔允许列表，末尾放一个拒绝规则。因此，已部署的策略与可复用的软件项目遵循同一原则：明确允许什么流量，而不是依赖没有解释的默认设置。

## 公布出口中继说明

出口中继说明应该解释：

- 此地址正在运行 Tor 出口中继。
- 运营者并不是每一条连接的来源。
- Tor 是许多互不相关的人使用的匿名网络。
- 滥用处理人员可以在哪里获取更多信息或联系运营者。

我公开的 [Tor 出口中继说明](https://tor-exit.brokenbotnet.com/)为 ShinobiKenshin 提供了这些背景信息。页面标明服务器的出口身份，公布中继详情，说明运营者能够和不能确定什么，并告诉滥用处理联系人需要什么信息才能有效处理报告。

这份说明并非能够挡住每一次投诉。它只是让调查者从一个陌生的 IP 地址快速找到准确解释的一条途径。反向 DNS 与服务商记录也应该传递相同的信息。

## 第一份报告到来之前就建立滥用处理流程

不能只设置一个没人监看的滥用联系邮箱，而不制定处理流程。

我希望准备好一套客观、冷静的答复：

1. 确认该地址是 Tor 出口中继。
2. 解释被报告的源地址属于许多人共用的一台中继。
3. 不宣称自己掌握中继所不具备的用户或流量信息。
4. 附上 Tor Project 介绍该网络的资料。
5. 保留投诉与答复，供运维记录使用。
6. 将法律请求交给具备资质的法律顾问，而不是临时自行应对。

这不是法律建议。不同司法管辖区的法律与实际风险不尽相同。不愿承担这种不确定性的运营者，应该运行网桥或非出口中继。

## DNS 成为出口中继健康状况的一部分

出口中继替 Tor 客户端进行 DNS 解析。一台中继可能有充足的可用带宽，却因为解析器缓慢、受到封锁或不可靠，提供很差的服务。

同一份出口中继设置指南建议大型出口中继监测 DNS 超时情况，并考虑 DNSSEC 验证和 QNAME 最小化等解析器功能。解析器地址和出站接口也值得关注，因为影响 Tor 地址的封锁措施可能间接影响 DNS 的可用性。

DNS 并非可有可无的辅助服务，而是出口中继直接影响用户的可靠性组成部分。

出口策略允许连接目的端口 `53`，与承担解析器责任是两件事。前者控制用户能够通过出口访问哪些 TCP 目的地，后者则处理代 Tor 客户端发起的 DNS 请求。

## 不要检查用户流量

运营出口中继并不能成为观察或修改用户流量的理由。Tor 对中继运营者的要求十分直接：不要查看或改变网络流量，不要暴露用户或目的地信息，保持安全日志选项启用，避免公布可能损害用户安全的细粒度统计数据。[^operator-expectations]

监控应该回答进程状态、可达性、汇总容量和 DNS 错误等运维问题，而不应该演变成对中继原本要保护的人群的监视。

{{< post-figure src="images/posts/running-tor-exit/shinobikenshin-nyx-bandwidth.png" alt="Nyx 监控 ShinobiKenshin，显示汇总带宽、在线时间、共识标志、指纹及出口策略" class="post-figure--wide" >}}
Nyx 显示中继的汇总带宽、在线时间、共识标志、指纹和公布的出口策略。它提供运维可见性，却不识别用户或其目的地。
{{< /post-figure >}}

## 信誉报告需要结合背景理解

公开的信誉数据库提供了有用的运维信号，却不是归因系统。在留存的一张 AbuseIPDB 查询结果里，ShinobiKenshin 的 Tor 出口地址 `172.234.92.148` 曾有15份报告和30%的置信度。同一查询结果还识别出该地址是一台 Tor 出口中继，并说明地址所有者与服务商都不是所报告行为的直接实施者。

{{< post-figure src="images/posts/running-tor-exit/historical-exit-abuseipdb-report.png" alt="172.234.92.148 的 AbuseIPDB 查询结果显示15份报告、30%置信度，并识别出该地址是一台 Tor 出口中继" >}}
许多互无关联的用户共用出口中继地址，该地址可能因此累计滥用报告。报告是关于当时地址信誉的观测证据，而不是证明流量由中继主机或运营者发起的证据。
{{< /post-figure >}}

不同数据库的结果也可能有所不同。[Spamhaus 对 `172.234.92.148` 的信誉检查](https://check.spamhaus.org/results?query=172.234.92.148)报告没有问题。无论是干净的结果，还是一批报告，都不是永久状态。名单会变动，各数据库衡量的内容也不同。运营者仍然需要调查宿主机的健康状况、确认 Tor 仍是该地址的唯一公开用途，并在收到投诉时向服务商提供准确背景。

## 生命周期和信誉都需要时间积累

一台新出口中继不会立刻变得与一台长期运行的出口中继等同。一份获接受的 Tor 政策提出了一个可配置的四天准备阶段，旨在增加部署恶意出口的成本。具体技术实现仍有待后续规范明确。[^exit-lifecycle]

这也印证了一项更广泛的运维原则：持续性很重要。稳定的身份、可预期的在线时间、正确的联系信息和透明的运营，这些价值无法通过快速替换实例重新创造出来。

## 这个角色让责任变得可见

出口容量是必要的，因为通向公共互联网的 Tor 线路必须有最后一跳。洋葱服务线路始终留在 Tor 网络中，不使用出口中继。出口角色之所以有价值，恰恰在于它代替那些本不必暴露自己身份的用户承担了风险。

这种贡献需要服务商许可、审慎的出口策略、可靠的 DNS、透明的说明、精心设计的监控，以及提前建立的滥用处理流程来支撑。那行配置，是运营出口中继最微不足道的一部分。

## 参考资料

[^legal-faq]: Tor Project 和 Electronic Frontier Foundation，[“The Legal FAQ for Tor Relay Operators”](https://web.archive.org/web/20260619110525/https://community.torproject.org/relay/community-resources/eff-tor-legal-faq/)。
[^exit-setup]: Tor Project，[“Exit Relay Setup”](https://web.archive.org/web/20260520221647/https://community.torproject.org/relay/setup/exit/)。
[^operator-expectations]: Tor Project，[“Expectations for Relay Operators”](https://web.archive.org/web/20260529215252/https://community.torproject.org/policies/relays/expectations-for-relay-operators/)。
[^exit-lifecycle]: Tor Project，[“Lifecycle of a Tor Exit”](https://web.archive.org/web/20260529215252/https://community.torproject.org/policies/relays/102-tor-exit-lifecycle/)。

[shinobi-1aeo]: https://metrics.1aeo.com/relay/64CE119D87F0A28F31D74280FB9675D880CA4BFA/ "1AEO Metrics 上的 ShinobiKenshin"
[shinobi-tor-metrics]: https://metrics.torproject.org/rs.html#details/64CE119D87F0A28F31D74280FB9675D880CA4BFA "Tor Relay Search 上的 ShinobiKenshin"
