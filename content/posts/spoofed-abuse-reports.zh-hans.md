---
title: "三次被停服、两次重装，还有一台当时根本没在运行的 Tor 中继"
seo_title: "ShinobiKuma 和关于 TCP 22 端口的滥用报告"
date: 2026-12-29T23:15:00+09:00
lastmod: 2026-12-31T02:07:10+09:00

description: "我在俄罗斯运营的 Tor 中继不是出口节点。我停掉 Tor 将近三个小时后，却有人举报它扫描了 22 端口。抓到的数据包和 JustHost 的网络记录究竟说明了什么？"
summary: "手里有一份抓包记录，VPS 也刚重装过，结果又来了一封滥用投诉。我停得太早了，差了整整 78 分钟。"
image: "images/posts/spoofed-abuse-reports/cover.jpg"
image_alt: "雪中的 Kuma 在漆黑的终端旁阅读投诉，四封盖有警告印章的信飞过圣彼得堡的天空。"
thumbnail: "images/posts/spoofed-abuse-reports/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "Shinobi", "operations"]
toc: true
draft: false
---

12月21日20:13（UTC），我正盯着防火墙的两个计数器。一个是15，另一个是零。三分钟后，它们变成了21和零。

第一个计数器记录的似乎是其他人的 SSH 服务器返回的应答。第二个记录的是防火墙拦下的、目的端口为22的出站数据包。

Tor 已经停止运行，而我刚刚重装了服务器。

{{< post-figure src="images/posts/spoofed-abuse-reports/cover.jpg" alt="雪落在 Kuma 身上，它在静止的电脑旁阅读滥用投诉。脚边的通知沾着冷咖啡，四封信越过圣彼得堡的天际线。" class="post-figure--wide" >}}
Kuma（熊）在日语里就是熊的意思。圣诞节期间，我倒真想让这只熊好好冬眠一会儿。
{{< /post-figure >}}

在 [JustHost](https://justhost.ru/) 的建议下，我开始抓包。当晚把文件发给了他们，自己也留了一份副本。最后一个包到达的时间是21:23:15。

下一份滥用报告对应的却是 **22:41:26**。按报告的说法，我的服务器又在扫描22端口。

## 一再出现的投诉

[ShinobiKuma](https://relays.brokenbotnet.com/#576E77EE) 是我在俄罗斯圣彼得堡运营的一台非出口 Tor 中继。我曾写过一篇关于 [在 MidnightBSD 上运行它]({{< relref path="posts/linux-bsd-sunos.md" lang="en" >}}#midnightbsd--two-routing-tables-for-kuma) 的文章，在那里为 Tor 和宿主机分别设置了路由表。报告涉及的IP地址为 `194.87.197.42`，Kuma 的 [Tor 指纹](https://metrics.torproject.org/rs.html#details/576E77EE584906041FF504592E5C51EE471707A2) 为 `576E 77EE 5849 0604 1FF5 0459 2E5C 51EE 4717 07A2`。

[VXG-NET](https://www.abuseipdb.com/user/169013) 的第一份记录日期是11月26日。JustHost 的记录显示，我第一次重装发生在11月29日。

12月16日，同一个账号又举报了 Kuma。控制面板上有两条投诉，但客服确认它们是同一份投诉的重复记录。次日他们解除限制，没有要求重装。

三天后，我又失去了网络连接。[JustHost 在12月20日的回复](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/02-Provider-Correspondence/01-JustHost-Response-RU.png) 解释了为什么这些日期如此熟悉。三条记录里只有19日那条是新的。而22日导致服务器断网的投诉里，这三条又全部出现了。

以下是 [四条记录](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/06-Recurring-Abuse-Complaint/01-VXG-NET-Report-2026-12-21.webp)，按时间先后排列。全文使用 UTC 时间。

| VXG-NET 报告日期 | 时间（UTC） |
| --- | --- |
| 2026年11月26日 | 13:49:05 |
| 2026年12月16日 | 17:51:42 |
| 2026年12月19日 | 22:23:53 |
| 2026年12月21日 | 22:41:26 |

四份报告均由账号 `169013` 提交，类别为 *Port Scan*（端口扫描）和 *Hacking*（入侵）。备注全文每次都一模一样，连标点也没有变化。

```text
port=22, indicator_type=N/A
```

如果你在看截图，这里有一点容易搞混。在 [21日20:44](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/06-Packet-Capture-and-AbuseIPDB.webp)，API 已经显示两名举报者提交的 **四份报告**，滥用置信度为13%。其中只有三份来自 VXG-NET。另一份是 ICS Labs 于11月26日12:07:16提交的 *Exploited Host* 报告。我不知道它是否有关联。[较早的导出记录](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/03-AbuseIPDB/01-Original-Report-Export.csv) 还包括2026年7月和2023年3月的记录，不属于这一 API 快照。我查询 [Spamhaus](https://check.spamhaus.org/results?query=194.87.197.42) 时没有发现问题。

## Kuma 在22端口上做了什么？

我自己的 SSH 服务监听的是另一个端口。但这完全不能说明 VPS 可以向哪里 **主动发起连接**。

Kuma 的 [出口策略](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/01-Technical-Evidence/05-Tor-Identity-and-Configuration.txt) 是 `reject *:*`。没有人能把它作为 Tor 的最后一跳，去通过 SSH 连接别人的服务器。但 VPS 上的所有进程（包括 Tor 自身）仍然需要逐一核查。

在 MidnightBSD 4.0.10 上，IPFW 规则 `1202` [拦截了44个数据包](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/01-Technical-Evidence/07-IPFW-Accounting.txt)，共2,640字节。我把该规则的日志数量限制为20条。[可以逐条查询的20条记录](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/01-Technical-Evidence/04-IPFW-Historical-Denials.txt) 中，18条发往 NTH302R1，两条发往 NTH303R1。

[两台都是 Tor 中继](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/04-Public-Verification/01-Relay-References.txt)。它们都把22端口设为 ORPort，也就是接收其他 Tor 中继连接的端口。

这就给了 Kuma 尝试连接这两个地址一个完全正常的理由。但日志并未说明哪个进程发送了每个包，也没有记录另外24个包的目的地。我能找到最早的拦截记录是在12月1日，不能用它来证明11月发生了什么。

我想把这些地址与投诉中的地址进行对照，但投诉中连一个目的地址都没有。

## 全新安装，原来的IP

JustHost 给了我24小时的网络访问权限来恢复数据。Tor 必须保持停止状态，同时我需要阻止所有发往 TCP 22端口的出站连接。再有投诉，服务器就可能再次断网。

SSH 可以登录，但 noVNC 控制台正在维护。12月21日 JustHost 帮我完成了重装。没有 Debian 13 模板，所以先装了 Debian 12，再由我升级到13。IPv4 和 IPv6 地址都没变。

出于额外的安全考虑，我通过 [两台跳板机](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/SX6IGB2BTOEJIPUOULPNA4SH4C4O2OQZ/) 使用 SSH 连接 Kuma。重装后我重新配置了仅允许密钥认证的 SSH、Fail2Ban 和持久化日志，并设置防火墙默认拒绝入站流量。

这次即便日志写满，我也希望还能掌握包的数量。我使用 nftables 阻断并统计 IPv4、IPv6 所有目的端口为 TCP 22 的出站数据包，只有日志记录本身做了速率限制。

设置拦截规则后，我 [禁用描述符发布](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/04-Outbound-TCP22-Blocked.webp)，短暂启动 Tor，随后将其停止并禁用开机自启。[停止日志](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/02-Tor-Shutdown-Evidence.txt) 显示时间为 **19:59:27**。这就是为什么圣诞节前几天，我会盯着 [那两个计数器](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/05-Firewall-Counters.webp)。

22:41的报告距离我停止 Tor 已经近三小时。JustHost 于第二天早上，也就是12月22日05:42收到投诉。[Kuma 再次被断开网络](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/06-Recurring-Abuse-Complaint/03-JustHost-Investigation-Response.txt)。

两次重装，三次暂停服务。我越来越擅长重装 Kuma 了，但我更希望自己是在运营它。

## 收到一个我没有发出过的请求的应答

用 SSH 连接一台机器时，通常先由我的一端发送 SYN 这个 TCP 数据包。如果对方正在监听，就会返回 SYN-ACK，我这一端再用 ACK 确认。这就是 [三次握手](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.5)，甚至发生在 SSH 身份验证之前。如果端口关闭，则可能以 RST（复位）回应 SYN。

下面是12月21日从对方22端口收到的两个包，对方地址已隐藏。时间精确到秒。

| UTC | Kuma 本地端口 | 标志位 |
| --- | --- | --- |
| 20:44:24 | 53475 | RST-ACK |
| 20:46:34 | 47635 | SYN-ACK |

这两次通信，我都找不到与之对应的出站数据包。

假设别人的机器收到一个数据包，源地址栏里写着我的IP。它会把应答发到哪里？我的机器。如果有人伪造了这个源地址，这就是 IP 欺骗（IP spoofing）。返回到我这里的应答被称为反向散射（backscatter）。

<figure class="post-figure">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 450 268" width="100%" role="img" aria-labelledby="kuma-flow-title kuma-flow-desc">
  <title id="kuma-flow-title">Kuma 如何可能收到未经请求的应答</title>
  <desc id="kuma-flow-desc">虚线表示一个假设：未知发送者使用 Kuma 的地址向远程22端口发送 SYN。实线表示 Kuma 实际观察到的方向：从22端口收到 SYN-ACK 或 RST-ACK。第一个包并未被观察到。</desc>
  <rect width="450" height="268" rx="12" fill="#111e30"/>
  <g font-family="sans-serif" font-size="19" font-weight="bold" text-anchor="middle">
    <rect x="16" y="16" width="418" height="46" rx="8" fill="#302b31" stroke="#efb775"/>
    <text x="225" y="46" fill="#ffd191">未知发送者</text>
    <path d="M42 63v37" stroke="#efb775" stroke-width="3" stroke-dasharray="6 5"/>
    <path d="m34 97 8 11 8-11" fill="#efb775"/>
    <text x="62" y="91" text-anchor="start" fill="#ffd191" font-weight="normal">可能伪造 Kuma 源地址的 SYN</text>
    <rect x="16" y="110" width="418" height="46" rx="8" fill="#223653" stroke="#91b3eb"/>
    <text x="225" y="140" fill="#d9e6ff">远程 TCP 22端口</text>
    <path d="M42 157v37" stroke="#6be4cd" stroke-width="3"/>
    <path d="m34 191 8 11 8-11" fill="#6be4cd"/>
    <text x="62" y="185" text-anchor="start" fill="#88efdc" font-weight="normal">观察到的 SYN-ACK 或 RST-ACK</text>
    <rect x="16" y="204" width="418" height="46" rx="8" fill="#163739" stroke="#6be4cd"/>
    <text x="225" y="234" fill="#c4fff3">ShinobiKuma</text>
  </g>
</svg>
<figcaption>反向散射的一种可能解释。我实际看到的是沿实线方向到达 Kuma 的数据包，虚线部分只是我的假设。</figcaption>
</figure>

[脱敏后的抓包文件（PCAP）](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/07-TCP22-Packet-Capture-Redacted-IPv4.pcap) 中含109个IPv4包。其中52个是从22端口 **发来** 的 SYN-ACK，50个是 RST-ACK。剩下7个是 **发往** Kuma 的22端口的 SYN。如果只统计所有包含22的数据包，很容易把那7个也混进来。

这段时间内，我没有抓到任何涉及 TCP/22 的出站IPv4包。公开版本排除了24条无关IPv6记录，并清除了链路层地址。[抓包说明](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/08-Packet-Capture-Summary.txt) 记录了具体时间以及两个文件的哈希值。

我多么希望能把覆盖22:41的抓包发给 JustHost。但我的抓包早了78分钟结束。此外，nftables 规则计数为零只说明通过该规则的流量情况，不能排除机器发送原始数据包的所有可能途径。

所以我不断询问 JustHost，他们能从自身网络看到哪些流量离开我的 VPS。

## 还有谁收到了这些报告？

读到 [Pierre Bourdon 于2024年10月发表的文章](https://delroth.net/posts/spoofed-mass-scan-abuse/) 时，我认出了 delroth 寻找出站扫描却发现另一方向返回 RST 的情形。他也做了一件非常合理的事：检查哪些 Tor 中继使用22端口。

下个月，[gus 公开了 Tor Project 的调查结果](https://blog.torproject.org/defending-tor-mitigating-IP-spoofing/)。一场协同进行的源地址欺骗攻击导致包括非出口中继在内的 Tor 基础设施受到投诉。在社区、InterSecLab 和 GreyNoise 协助下，他们追踪到攻击源，并于2024年11月7日使其停止。我把文章发给了 JustHost。我没有证据表明两年后 Kuma 遭遇的情况与那次事件的实施者有关。

12月22日，我 [在 tor-relays 邮件列表询问](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/thread/CZHZFJYWUTOUVYNTNRIQSZ6OJUZQJRNT/) 是否还有其他人收到同一举报者的投诉。

[Marco Moock](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/XOS2B75WIY3SS7C7L6TBVFZJC2EESWHM/) 建议检查打开的套接字和防火墙连接跟踪表。我也很想立即这么做，但 SSH 连不上，控制台也还没恢复。把一台服务器断网之后再调查上面发生的事，多少有点不方便。

[ClaireNET 的 Ali](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/Z75INPFZJFF3XK7LZDU74VQS34LXTVFQ/) 曾应对来自多方的投诉。对 Ali 有帮助的是让服务商亲自阻断目的端口22的出站流量，并留下解释反向散射的备注。我也向服务商提出了同样的请求。

另一名运营者 forest 向我推荐了 [LowEndTalk 上的一场讨论](https://lowendtalk.com/discussion/comment/5029074/#Comment_5029074)。根据 [forest 在邮件列表中的描述](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/XQSK47XSTDS3HNMZN5L3ET7RKIPAMW4V/)，JustHost 已确认事发时段没有出站端口22的数据包。那些服务器会静默丢弃无效数据包，但投诉依然不断。forest 提出的可能性之一，是有人分别向通信双方发送伪造流量。我无法从自己的角度确认抓包中的主机与投诉是否有关。

我们确实在 [ENTERNET 的 IX 成员列表](https://www.enternet.jp/services/ix/members/) 上找到了 VXG-NET 的名字。[forest 已经写邮件](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/D43Y6XA5W2BMJFYJNWO4EEBZFHALNOSB/) 联系了 ENTERNET、日本某大学的网络运营中心和另一位中继运营者，所以当时我暂缓了再次发邮件。我仍不知道这个 IX 成员和 AbuseIPDB 账号除了名称以外是否有什么关联。

[George](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/YDIPATZ2ZSM5ZOPBWDK4JOLZA3O72A63/) 建议也向据称收到扫描的一方说明情况。想想他们的日志会是什么样子很有帮助：即使对方准确地记录到一个来自我IP的入站 SYN，我这里也可能根本没有发送记录。

即便整个圣诞节都在重写 Kuma 的防火墙规则，另一张网络上的某人还是能把我的IP作为 SYN 的源地址。我的防火墙第一次看到的也许就是应答。

这正是 [BCP 38](https://www.rfc-editor.org/rfc/rfc2827) 所涉及的问题。转发该 SYN 的服务商可以根据发送者获分配的地址范围检查源地址。如果超出范围，就可以在该包进入互联网前将其丢弃。作为客户，我能做的是请 JustHost 检查22:41时实际有哪些数据包离开 Kuma。

### 是否应该一直阻断22端口？

[Roger Dingledine](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/7N3J4WOLAHBXTI7KM7NSOH7Q765RYOE6/) 指出了我自己的 IPFW 日志已经能说明的问题：中继可以使用22端口作为 ORPort，网桥也可以。永久阻断会妨碍合法的中继间连接，或延迟网桥的可达性检测。

临时阻断可以帮助调查投诉，尤其在服务商能够独立验证的情况下。正常运行时，我会遵循 [Tor 关于出站过滤的指南](https://support.torproject.org/relays/running/configure-outgoing-filters/)。请不要直接照搬我为了排查问题使用的规则。

## 22:41 时 JustHost 看到了什么

圣诞节当天，我终于了解到了自己抓包遗漏的15分钟。JustHost 的工程师检查了 **12月21日22:35 至22:50 UTC** 的流量。下方俄语回复中，这相当于莫斯科时间22日的01:35 至01:50。

{{< post-figure src="images/posts/spoofed-abuse-reports/network-findings-2026-12-25.png" alt="JustHost 脱敏后的俄语回复称，核查时段内几乎没有出站流量，也没有22端口扫描；前三个日期没有按端口划分的数据。" class="post-figure--terminal" >}}
12月25日，JustHost。[我的英文译文](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/07-Independent-Network-Investigation/02-JustHost-Network-Findings-EN.txt)。他们回复正文中的时间均为莫斯科时间。
{{< /post-figure >}}

工程师没有发现我的 VPS 有 **向外扫描22端口** 的行为，几乎没有任何出站流量。他们指出，没有出站连接却收到未经请求的 SYN-ACK 和 RST-ACK，是第三方伪造我的源IP时会出现的典型情况。

这是我第一次在关键时间段获得来自自己机器之外的答复。他们也明确说明记录的局限性：对于11月26日、12月16日和19日，没有同等的按端口划分的数据。

这时 VPS 仍然断网，续费期限是第二天。

## 谁收到了滥用投诉邮件？

[JustHost 让我联系 InterLIR](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/07-Independent-Network-Investigation/04-InterLIR-Referral-EN.txt)。我向 JustHost 支付 VPS 费用，InterLIR 又是怎么参与进来的？

我在 RIPE 数据库查询 `194.87.197.42`。顺着一条记录中的链接，能找到好几个不同的组织。

* 上级 [194.87.0.0/16 地址分配](https://rest.db.ripe.net/ripe/inetnum/194.87.0.0%20-%20194.87.255.255.json) 注册给了 [Reliable Communications s.r.o.](https://rest.db.ripe.net/ripe/organisation/ORG-RCS23-RIPE.json)，国家字段为 CZ（捷克）。而我的 VPS 在俄罗斯。
* 更具体的 [194.87.196.0/23 分配记录](https://rest.db.ripe.net/ripe/inetnum/194.87.196.0%20-%20194.87.197.255.json) 列出了 [Baxet Group Inc.](https://rest.db.ripe.net/ripe/organisation/ORG-BGI3-RIPE.json) 和维护者 `interlir-mnt`。[滥用联系人](https://rest.db.ripe.net/ripe/role/ACRO45564-RIPE.json) 是 `ripe@interlir.com`。
* [RIPEstat](https://stat.ripe.net/data/network-info/data.json?resource=194.87.197.42) 显示该 /23 由 [AS51659](https://rest.db.ripe.net/ripe/aut-num/AS51659.json)（[LLC Baxet](https://rest.db.ripe.net/ripe/organisation/ORG-LB12-RIPE.json)）宣告。我查询时 [RPKI 验证](https://stat.ripe.net/data/rpki-validation/data.json?resource=AS51659&prefix=194.87.196.0/23) 为有效。这说明该 AS 获授权宣告这条路由，却不能说明某个 TCP 数据包究竟是谁发出的。

这解释了邮件地址的来源。它们之间的商业安排并不是查询注册数据库就能弄清楚的。

12月25日，我用我的滥用专用邮箱发出了一封签名邮件，附上IP、最新报告时间、JustHost 的结论和抓包。我请求提供目的IP和端口、包含时区的准确时间戳、原始检测记录，以及他们将我的服务器认定为源头的依据。

JustHost 让我把收到的回复转发给他们。InterLIR 替我省了这一步，直接把我自己的邮件转回了 JustHost。

其中没有附上任何答复。客服确认，InterLIR 于12月22日提交的投诉列出了同样的四个时间（精确到分钟），分类为 *Port Scan* 和 *Hacking*，涉及22端口。没有目的地址、时区或网络日志。这些条目与 AbuseIPDB 的报告相符，但我仍不知道 InterLIR 是如何获得它们的。

JustHost 也直接向 InterLIR 索要目的地址、端口、时间、日志及认定我IP的依据，并请求撤回投诉。他们同意，即便 InterLIR 不回复，也可以依据自己的网络数据处理我的申诉。

### 只有我的地址遭到举报吗？

我想看看同一账号报告该网络其他地址的频率。这下圣诞节当天有东西可读了。

我通过 AbuseIPDB 查询了 `194.87.197.0/24` 的全部地址、JustHost 网站的7个地址和 Baxet 的另外一个地址，时间范围为365天。保存的结果共覆盖 **264个地址、838份报告**，只有 Kuma 的地址有 VXG-NET 的报告。

之所以选择这个 /24，是因为我的地址就在其中。JustHost 还有大量地址未经检查，这也几乎无法说明是否有人专门针对 Kuma。

在该样本之外，我已 [在 tor-relays 提到](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/FXMKS7KSQGW7LFEBIQFHTRUOHWHAZ6WK/) 1AEO 的非出口中继 [token](https://metrics.1aeo.com/relay/6AF0FA4268DA70A58D5C97247D9E9377DDDBA0A3/) 的地址 [64.65.62.41 也有类似的报告](https://www.abuseipdb.com/check/64.65.62.41)。我在那里看到的最新时间是12月21日18:26:50。

我询问能否把 Kuma 更换到另一个地址段，最好是直接分配给主机商的地址段。JustHost 根据所在地地址池自动分配IP，无法保证指定范围或所有者。如果问题总是跟着公开的中继地址走，一个新地址又能帮我多久？

## 不必进行第三次重装

从2025年12月起，我一直是 JustHost 的客户。我已预存了接下来几个月的资金，此时却要为一台无法访问的 VPS 再付一个月费用。值得肯定的是，JustHost 把续费日期从12月26日延到了1月1日，给了我额外6天。

截至12月27日，[他们已撤回投诉并恢复网络访问](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/07-Independent-Network-Investigation/07-JustHost-Final-Decision-EN.txt)。工程师的调查结果已经足够，不必重装现有系统，也无需等待 InterLIR 的回复。他们说违规标记会自动清除，之后可以再次更换IP或位置。那部分我尚未独立确认。

27日我通过在线聊天继续联系 InterLIR，收到自动确认。我也试过他们的工单系统，但必须先完善资料，最终没有提交工单。JustHost 解决投诉时，我们双方仍未得到我所请求的目的地址或日志。我没有确认 InterLIR 自己是否清除了任何记录。

我还通过自己的 AbuseIPDB 账号提交了删除申请。我分享防火墙记录，并随着新报告和回复的到来持续补充证据目录。[报告政策](https://www.abuseipdb.com/reporting-policy) 中有两点尤为相关：源地址很可能被伪造的行为不得报告；TCP 连接必须完成三次握手才可报告。

所以我才想知道 SYN-ACK **之后** 发生了什么。对方机器到底有没有看到最后一个 ACK？

{{< post-figure src="images/posts/spoofed-abuse-reports/takedown-2026-12-29.png" alt="2026年12月29日，AbuseIPDB 将 194.87.197.42 的删除申请标记为 Approved。" class="post-figure--terminal" >}}
12月29日。[删除申请获批邮件](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/08-AbuseIPDB-Resolution/01-Takedown-Approval-Email-Redacted.png) 确认了移除。[当天的公开查询](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/08-AbuseIPDB-Resolution/03-Clean-IP-Status.png) 显示滥用置信度为0%，没有报告。
{{< /post-figure >}}

我还从来没像这次一样，打开 [Kuma 的IP页面](https://www.abuseipdb.com/check/194.87.197.42) 发现什么都没有可读而如此高兴。我仍然不知道疑似伪造的包来自哪里、由谁发出、为什么发出。删除申请获批不能解释 VXG-NET 看到了什么，也不能证明有人故意提交了错误报告。

## 把证据保存在随时能够访问的地方

起初我私下发送日志和截图。每来一份新投诉，我都得重新说明哪些日期已经处理过、当时运行的是什么系统，以及每项证据对应哪个时间段。第一份 README 甚至在写完当天就过时了。

我把 [第一份 README](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/01-Technical-Evidence/00-Original-README-2026-12-21.txt) 和原始报告导出、防火墙摘录、脱敏IPv4抓包、俄语客服回复及英文翻译、删除决定一起保存在 [Shinobi Public Archive](https://archive.brokenbot.net/)。要对照时间，可以从 [时间线](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/07-Independent-Network-Investigation/05-Investigation-Timeline-UTC.txt) 开始。你也可以 [将整个文件夹下载为 ZIP](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence-2026-12-29.zip)。

我对 [SHA-256 校验清单](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/SHA256SUMS.txt) 使用 [自己 OpenPGP 密钥](/0xB3BD6196E1CFBFB4.asc) 对应的私钥进行了签名。[分离签名](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/SHA256SUMS.txt.asc) 可以验证文件是否与我分享的版本一致。我私下保留了未经脱敏的原件。

## 为什么我仍然想在俄罗斯运营中继

[12月29日在邮件列表回复](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/WHEZ6BEWHR5TFC3EIKZ65I7YAKMIY73L/) 时，Tor 已经停止，VPS 也处于关机状态。这次是我自己关掉的。

JustHost 确认允许我运营非出口中继。我问他们，如果明天我把它开起来，然后又收到备注完全一样的新投诉，会发生什么？

他们无法保证我不会被断网，也要求在再次启动 Tor 之前保持目的端口22的出站阻断。网络限制会自动触发。按照他们处理端口扫描投诉的一般流程，需要重装，并对个案进行审查。他们说以后审查会纳入此次调查和我的日志，也建议把 Tor 配置与身份密钥备份到服务器之外。

这是很好的建议。请加密保存备份，并确认能够恢复。我想根据这一周的经历再补充一条：证据也要保存在服务器之外。最需要日志的时刻，可能正是你无法通过 SSH 连接的时候。

如果你是主机商，JustHost 为我做的最有帮助的事，是检查在 VPS **外部** 观测到的15分钟流量。请把这些数据保留到可以审查申诉的时候，并在再次暂停客户之前核对已经解决的条目。如果你提交报告，请注明目的地、时区，以及你观察到了握手的哪些步骤。要是我能拿到两端的时间戳，我很乐意用圣诞节来对照它们。

取消 VPS 是完全合理的选择。我可以为下一个月的主机费用做预算，但每当有人在日志中看到我的IP就要再花一晚重建机器，这种事很难安排。

我在 [Returning the Favor（回馈）]({{< relref path="posts/tor-relays-project.md" lang="en" >}}) 中写过自己无法直连 Tor、需要求助网桥的经历。当公开中继地址被阻断时，[网桥](https://bridges.torproject.org/) 给用户提供了另一条进入网络的途径。Kuma 的地址就在公开列表里。把它放在圣彼得堡并不能帮助俄罗斯用户绕过针对这些地址的封锁。作为中间中继，一旦用户能够进入 Tor 网络，它就负责在其他中继之间传递流量。

这两类节点我都在运营。我还记得自己需要前者的时候，却把后面的线路视为理所当然。

在为 [下一台中继]({{< relref path="posts/diversity-first.md" lang="en" >}}) 寻找落脚点时，我会考虑国家、宣告该地址的自治系统以及能够维护的操作系统。把接下来几台都放在我熟悉客服团队、能在几分钟内完成安装的网络上会很容易。但只要一家服务商作出决定，就可能同时导致好几台中继下线。

如果每当一个国家的中继难以运营，我就把它排除在外，最后我愿意部署中继的地方就只剩屈指可数的几个。我不希望最先被划掉的正是人们已经难以接入 Tor 的地方。

感谢所有在圣诞节抽出时间和我一起排查22端口问题的 tor-relays 成员。<3

我仍然想在俄罗斯运行 Kuma。在把它重新开起来之前，还有两个问题需要和服务商解决：Kuma 能否连接其他中继，包括使用22端口的那些？如果同样四个日期的投诉再次出现，下面又多了一条第五个日期，能否先核查那条新记录，再让我清空磁盘？
