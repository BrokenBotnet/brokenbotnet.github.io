---
title: "在十五个地区运营 Tor 中继教会了我什么"
seo_title: "在十五个地区运营 Tor 中继的经验"
date: 2026-07-17
lastmod: 2026-07-17
description: "建设和维护一个地理位置与技术平台多样化的 Tor 中继网络时积累的运维经验。"
summary: "更大的中继网络不仅意味着更多带宽，也意味着更多服务商、故障模式、升级途径，以及确保每个身份和配置都正确的责任。"
image: "images/posts/non-eu-relays/cover.jpg"
image_alt: "一座布满灯光的黄铜地球仪立在罗盘旁，俯瞰繁忙的港口"
thumbnail: "images/posts/non-eu-relays/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "operations", "infrastructure", "privacy"]
toc: true
draft: false
---

第一次运营 Tor 中继，感觉是在维护一台服务器。运营分布在不同地区、服务商、网络和操作系统上的一组中继，更像是在维护一个活生生的系统。

Shinobi Relays 目前记录了 {{< project-stat key="nodes" >}} 台中继与网桥，其中有 {{< project-stat key="public-relays" >}} 台公开中继及 {{< project-stat key="bridges" >}} 个网桥，分布于 {{< project-stat key="countries" >}} 个地区、{{< project-stat key="autonomous-systems" >}} 个自治系统，以及 {{< project-stat key="platforms" >}} 种平台。这些数字描述的是我的资产清单，而不是某一时刻的网络实时测量结果。真正的运维范围，包括这些节点背后的每一道防火墙、软件包来源、服务管理器、文件系统布局、IPv6 路由、身份密钥、服务商政策和故障恢复流程。

这一布局目前横跨欧盟之外的15个地区：日本、韩国、新加坡、马来西亚、印度尼西亚、越南、香港、澳大利亚、俄罗斯、土耳其、南非、加拿大、美国、墨西哥和巴西。

<p class="relay-location-flags" aria-hidden="true">🇯🇵 <span>•</span> 🇰🇷 <span>•</span> 🇸🇬 <span>•</span> 🇲🇾 <span>•</span> 🇮🇩 <span>•</span> 🇻🇳 <span>•</span> 🇭🇰 <span>•</span> 🇦🇺 <span>•</span> 🇷🇺 <span>•</span> 🇹🇷 <span>•</span> 🇿🇦 <span>•</span> 🇨🇦 <span>•</span> 🇺🇸 <span>•</span> 🇲🇽 <span>•</span> 🇧🇷</p>

维护这一套基础设施，让我改变了看待 Tor 基础设施的方式。

{{< post-figure src="images/posts/non-eu-relays/cover.jpg" alt="一座布满灯光的黄铜地球仪立在罗盘旁，俯瞰繁忙的港口" class="post-figure--wide" >}}
只有当地理位置、网络、平台和运维依赖不都处于同一个故障域时，中继网络才更有韧性。
{{< /post-figure >}}

## 资产清单不等于网络真相

资产清单描述的是我计划运营的内容，其中记录了中继名称、角色、地址、服务商、国家或地区、操作系统及家族成员关系。这些信息对维护必不可少，但无法证明当前 Tor 网络观察到了什么。

观测状态来自网络。一台公开中继虽然配置正确，却可能已经离线、无法访问、未出现在共识中，或正在等待取得某个标志。配置为 Guard 候选的中继，在目录权威分配该标志之前还不算 Guard。网桥是刻意不出现在公开共识中的，因此它们的可见性又是另一种模式。

这就是为什么 Shinobi Relays 将配置角色与 Onionoo 状态分开展示。仪表盘不应该把运营者的意图变成对实际网络状态的断言。

## 为什么要看向欧洲之外？

跳出成熟的欧洲主机服务市场，可以扩展网络的地理与司法管辖区分布，但前提是新地点同时改变了某项有意义的依赖。

地理标签本身并不是一个故障域。不同地区的几台中继仍可能共用同一自治系统、上游网络、服务商账号或自动化凭据。我自己资产清单中的 {{< project-stat key="countries" >}} 个地区与 {{< project-stat key="autonomous-systems" >}} 个自治系统的差距便是一个很好的提醒：地图看起来比背后的路由和管理架构分散得多。

所以，我把非欧洲地区的部署看作思考的起点，而不是多样性的证明。真正值得问的是：这台中继是否带来了新的网络、允许该角色的服务商、我有能力维护的平台、可靠的路由，以及一条自己确实能操作的恢复途径？

<div class="post-figure-pair post-figure-pair--equal">
{{< post-figure src="images/posts/non-eu-relays/aroi-frontier-builders.png" alt="AROI Frontier Builders 表中，relays.brokenbotnet.com 因覆盖较少见的中继运营国家或地区而名列第三" >}}
2026年7月的 [AROI 快照](https://web.archive.org/web/20260717142108/https://metrics.1aeo.com/misc/aroi-leaderboards.html#frontier_builders)中，Shinobi Relays 在覆盖稀少地区的广度上名列第三。这是特定时间点的排名，可能随着公开网络变化而改变。
{{< /post-figure >}}
{{< post-figure src="images/posts/non-eu-relays/aroi-jurisdiction-globetrotters.png" alt="AROI Jurisdiction Globetrotters 表中，relays.brokenbotnet.com 以覆盖15个非欧盟地区的中继位列第二" >}}
同一个快照中，Shinobi Relays 在非欧盟司法管辖区覆盖广度上位列第二，对应本文记录的那15个地区。
{{< /post-figure >}}
</div>

## 中继身份才是必须保留下来的部分

故障的容器可以替换，故障的服务器可以重建。在有条件恢复的情况下，中继身份应该经得住这两种操作。

重要的状态不在于镜像或安装的软件包，而在于保存着中继身份的数据目录，以及家族场景下的家族密钥。丢失这些状态会产生新的指纹和首次观测日期。替代中继也会失去先前中继的稳定性历史；在适用的情况下，它需要重新积累足够时间，才能有资格获得 Guard 或 HSDir 等标志。

因此，我的备份优先级从以下几项开始：

1. 中继身份密钥。
2. Happy Family 密钥。
3. 实际生效的 `torrc` 及其配置来源。
4. 服务商、地址分配、防火墙和灾难恢复记录。
5. 区分恢复后的中继与不同中继所需的监控上下文。

从来没有实际恢复过的备份，至今仍只是一种假设。恢复后的密钥所存放的位置与属主，和归档文件本身一样重要。

## 统一运维目标，而不是统一所有主机

Linux、BSD 家族和 SunOS 没有共同的服务管理器、权限模型、软件包布局或文件系统约定。假装它们都一样，只会造出脆弱的操作说明。

需要稳定实现的运维结果比使用相同的命令更重要：

- Tor 以专用的非特权账号运行。
- 数据目录持久化保存，且属主正确。
- 重启前完成配置验证。
- 所需端口能够被访问。
- 时间同步正常。
- 日志足以排查问题，但不会暴露用户活动。
- 已备份身份及家族密钥材料。

Debian 上可能涉及 `systemd` 和 `/var/lib/tor`。OpenBSD 使用 `rcctl` 和 `/var/tor`。NetBSD 的身份密钥可能放在 `/var/chroot/tor/keys` 内。OmniOS 使用 SMF，服务故障有时表现为进入 `maintenance` 状态。目标始终一致，但操作手册必须尊重不同操作系统的差异。

## IPv6 是一项运维依赖

目前 Shinobi 的全部中继条目都配置了 IPv6。这不等于说每一条路由时时刻刻都能被外部访问。公开中继可以通过 Onionoo 和外部探测检查，网桥则需要不会暴露其地址的私有监控。

服务商提供的原生 IPv6 与隧道 IPv6 有不同的故障模式。路由可能眼下正常，重启后却消失。隧道可能已经存在，但接口还没有就绪。服务商可能分配了一个前缀，却要求使用特定的网关。服务也可能在预期的地址出现之前就启动了。

持久有效的测试不是问“这个地址现在有响应吗？”，而是：

- 重启后地址能恢复吗？
- 网络就绪以后 Tor 才启动吗？
- 两种地址族的 ORPort 都可以从外部访问吗？
- 公布的描述符中包含预期地址吗？
- 配置能否避免绑定到宿主机实际无法拥有的地址？

不同中继出现的故障不一样。有些宿主机需要持久恢复隧道和路由。NetBSD 的备份必须考虑 chroot 中的身份密钥。OmniOS 通过 SMF 的 `maintenance` 状态报告故障，而不是通过 systemd 单元。Debian 宿主机则有 Tor 由宿主机管理和由容器管理两种情况，负责升级的对象不同。这些差异是多样性的运维成本，也说明为什么同一份照抄来的操作手册无法安全适用于所有主机。

## 监控需要有明确的负责人

健康信息是证据，不是补救措施。告警只有被能够采取行动的人或系统接收时才有用。

对于每台中继，我至少希望区分以下四项状态：

1. 服务进程正在运行。
2. 配置依旧有效。
3. Tor 已完成启动引导，且其 ORPort 可达。
4. 网络仍然能按预期观测到公开中继。

这些是不同的故障域。重启容器不能解决服务商账号过期、路由缺失、端口封锁或错误的家族元数据。

第三项还需要两种证据。Tor 的本地日志可以报告 ORPort 自检结果，外部探测则会测试公开网络路径。不能悄悄用其中一个结果来代替另一个。

## 多样性增加了工作量，也降低了共同风险

采用另一个国家或操作系统，并不天然有益。新增中继应减少某项有意义的共同依赖。不同品牌可能仍然转售同一个网络；不同国家可能依然通过同一个上游网络连接；如果没人了解第二种操作系统，引入它反而可能增加维护风险。

Tor Project 鼓励地理和自治系统多样性，因为集中化会降低网络的韧性。[^technical-considerations] 它对运营者的要求也强调，应保护用户的安全，维持有效的联系地址，避免拥有不成比例的控制权，并将运营中继视为一种公开且透明的责任。[^operator-expectations]

经验教训并不是要让每一项多样性统计指标都达到最大值，而是弄清哪些故障是共同的，再在真正能够改变风险的地方增加容量。

公开快照可以验证指纹、标志、自治系统、观测到的在线时间和测量的带宽，却无法验证私有网桥的可达性、是否做过恢复测试、服务商账号是否独立，以及两个品牌不同的服务是否共享管理控制平面。

## 我会给新中继运营者什么建议

从一台中继开始，做好记录。了解它在 Relay Search 中如何显示、获得标志需要多久、更新时会发生什么、身份密钥存在哪里，以及服务商怎样处理滥用报告。只有在信任第一台中继的恢复途径之后，再新增下一台。

能够保留证据的自动化才有价值。它应当显示哪些内容发生了变化、验证结果，并留下足够的上下文，供人们理解故障。我们的目标不是拥有大量无人管理的服务器，而是维持可用的基础设施，同时不因自动化而变得草率。

这就是在十五个地区运营中继教会我的东西：规模不是仪表盘上显示的数字，而是你可以持续兑现的独立承诺的数量。

## 参考资料

[^technical-considerations]: Tor Project，[“Technical Considerations”](https://web.archive.org/web/20260520034931/https://community.torproject.org/relay/technical-considerations/)。
[^operator-expectations]: Tor Project，[“Expectations for Relay Operators”](https://web.archive.org/web/20260529215252/https://community.torproject.org/policies/relays/expectations-for-relay-operators/)。
