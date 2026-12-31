---
title: "在 Linux、BSD 和 SunOS 上运营 Tor 中继"
seo_title: "跨 Linux、BSD 和 SunOS 平台运营 Tor 中继"
date: 2026-04-07
lastmod: 2026-12-18T22:13:00+09:00
description: "我如何在 Debian、Alpine、FreeBSD、OpenBSD、NetBSD、DragonFlyBSD、MidnightBSD 和 OmniOS 上构建、重启及恢复 Tor。"
summary: "NetBSD 的一个 chroot、MidnightBSD 上的两张路由表，以及一次因为我是 root 而失败的 FreeBSD 权限检查。"
image: "images/posts/linux-bsd-sunos/cover.jpg"
image_alt: "一只黑猫睡在三台显示器上，屏幕分别显示企鹅、BSD 小恶魔和初升的太阳"
thumbnail: "images/posts/linux-bsd-sunos/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "linux", "BSD", "MidnightBSD", "SunOS", "operations", "self-hosting"]
toc: true
draft: false
---

我曾在 FreeBSD 上以 root 身份执行配置检查，结果 Tor 报错说无法访问自己的数据目录。目录属主是 `_tor`，跟我的设想完全一样。我检查时忘了考虑服务自己的用户。

在 NetBSD 上，三项启动设置给了我两种不同的答案。最后一项设置指向0.4.9.17，但一直运行得好好的那个进程实际上还落后两个补丁版本。

现在，我会把这类事情记下来。每当 Tor 发布新版本，我都需要知道哪个二进制程序在运行、重启后会启动哪一个，以及眼前这台中继把密钥保存在什么地方。

{{< post-figure src="images/posts/linux-bsd-sunos/cover.jpg" alt="一只黑猫睡在三台显示器上，屏幕分别显示企鹅、BSD 小恶魔和初升的太阳" class="post-figure--wide" >}}
这只猫属于 MidnightBSD。
{{< /post-figure >}}

## 我会先看哪里

这是我在 [Shinobi Relays](https://relays.brokenbotnet.com/) 中使用的各套布局。源码构建、软件包安装或本地启动脚本，可能将相同的文件放在不同地方。重新构建之前，我先检查正在运行的服务以及实际生效的数据目录。

| 平台 | 服务管理 | Tor 用户 | torrc | 数据 / 密钥 |
| --- | --- | --- | --- | --- |
| Debian | `systemd` | `debian-tor` | `/etc/tor/torrc` | `/var/lib/tor`（`keys/`） |
| Alpine | Docker | `tor`（UID 100） | `/etc/tor/torrc` | `/var/lib/tor`（`keys/`） |
| FreeBSD | `service` / rc.d | `_tor` | `/usr/local/etc/tor/torrc` | `/var/db/tor` |
| OpenBSD | `rcctl` | `_tor` | `/etc/tor/torrc` | `/var/tor` |
| NetBSD | rc.d | `tor` | `/usr/pkg/etc/tor/torrc` | `/var/db/tor`、`/var/chroot/tor/keys` |
| DragonFlyBSD | rc.d | `_tor` | `/usr/local/etc/tor/torrc` | `/var/db/tor` |
| MidnightBSD | rc.d | `tor` | `/usr/local/etc/tor/torrc` | `/var/lib/tor` |
| OmniOS / SunOS | SMF | `tor` | `/usr/local/etc/tor/torrc` | `/var/lib/tor` |
{class="platform-paths-table"}

## Linux · 进程由谁负责？

我的 Debian 中继以 `debian-tor` 账号在 `systemd` 下运行。在 Alpine 上，我用 Docker 以 `tor` 账号运行 [Tor Guard Relay]({{< relref path="posts/tor-relays-project.md" lang="en" >}})。表格里的路径看起来相同，但 Alpine 上的这些路径其实在容器内部。

替换容器时，我检查挂载到 `/var/lib/tor` 的是哪个数据卷。一个看起来完全健康、数据目录却是空的新容器，会兴高采烈地生成一个新身份。千万不要等到那时候才发现挂错了数据卷。

在 Debian 上，我会查看服务单元的启动命令，并核实正在运行的 PID 对应哪个可执行程序。现有中继仍在处理流量时，我先构建好替代的二进制文件，待新程序通过配置检查后再重启。

## FreeBSD · 以正确的用户身份检查 {#freebsd--check-as-the-right-user}

在 [ShinobiKaimon](https://metrics.1aeo.com/relay/0EEE0B1EED5E35E1E3F2575CD0AFF160925FA63F/) 上，软件包管理器报告 Tor 锁定在0.4.9.11。当时我正在从源码构建0.4.9.18。看到 rc.d 服务使用的可执行程序之后，就明白这两种说法都说得通。

随后遇到了文章开头的那个权限错误。如果改变属主，反而会破坏原本正常工作的设置。真正有用的比较，是我手动传入的参数与服务用于选择 `_tor` 账号的那些参数有什么不同。

## OpenBSD · 用户账户在哪里切换

我在 OpenBSD 上构建的 Tor 位于 `/usr/local/bin` 下，读取 `/etc/tor/torrc`。这里的配置文件本身就包含 `User _tor`。我通过 `doas` 运行检查，让 Tor 执行与正式启动时相同的用户和组切换。如果一开始便用已降为非特权的用户进行检查，可能会在这一转换阶段失败。

我用 `rcctl` 管理服务。这台机器的 PID 文件位于 `/var/tor` 下。

## NetBSD · 重启后到底会恢复什么？

[ShinobiHishoken](https://metrics.1aeo.com/relay/5F926760730D0229C2F2D16D0DE0E8A3C2682ED1/) 的 rc.d 脚本在靠近开头的位置设置了一个命令，读取本地配置后，在更靠下的位置又设置了另一个命令。就连服务状态检查的结果也与正在运行的进程不一致。我在此处暂停了升级，对照实时命令和启动脚本。

对恢复来说，更重要的细节是 `/var/chroot/tor/keys`。如果只备份 `/var/db/tor`，就会遗漏保留 Hishoken 指纹所需的密钥。

## DragonFlyBSD · 在重启后恢复 IPv6

我用 Ravenports 提供构建依赖，并从源码编译 Tor。大部分目录布局与 FreeBSD 相似。差异直到我尝试在启动时恢复 IPv6 隧道才表现出来。

这个宿主机的路由命令使用 `-inet6`。我将隧道设置放进独立的启动脚本，并在重启后再次检查路由。手动启动的网络接口，并不能说明下次 VPS 启动时会发生什么。

## MidnightBSD · 为 Kuma 设置两张路由表 {#midnightbsd--two-routing-tables-for-kuma}

[ShinobiKuma](https://metrics.1aeo.com/relay/576E77EE584906041FF504592E5C51EE471707A2/) 原先运行 Debian。在 MidnightBSD 上，我想让 Tor 使用 Hurricane Electric 隧道，同时让宿主机保留服务商的路由。所以，我将它们放进两张独立的路由表，在该系统中称为 FIB。

| 路由表 | 我的用途 |
| --- | --- |
| FIB 0 | 宿主机正常使用的 IPv4 和 IPv6 默认路由 |
| FIB 1 | Tor 所选用的路由表，包含 IPv6 隧道 |

升级之后，我会检查**正在运行的 Tor 进程**所使用的 FIB。在自己的登录 shell 里执行 ping，测试的是宿主机的默认路由。

对于0.4.9.18，`mport` 没有可用的软件包更新。由于我要求静态链接 OpenSSL，从源码构建时仍需要显式指定 OpenSSL 前缀。构建通过后，最初几次重启后的状态检查都无法确认新进程。随后，它以 `tor` 账号出现，两个地址上都有监听器。我保留了以前的服务文件，直到检查了新进程和路由为止。

## OmniOS · 顺着 SMF 服务检查

在 [ShinobiShishi](https://metrics.1aeo.com/relay/A24D263E817AA29F4E1F210AC519EF590DB443CD/) 上，我从两条命令着手。

```sh
svcs -p svc:/network/tor:default
svcprop -p start/exec svc:/network/tor:default
```

第一条给我服务状态和 PID。第二条显示 Service Management Facility（服务管理设施）被配置为启动哪个程序。对该路径执行 `tor --version`，可以确认磁盘上的版本。但如果我刚替换了文件，还得检查进程何时启动，以及启动时记录了什么日志。

我还记下这个构建用到的 `gtar`、`gmake` 和库搜索路径，免得每次坐在 illumos 的 shell 前又重新摸索一遍。

## 我在 Tor 之外检查什么

我将管理工作与运行 Tor 的账号分开。在 Alpine 机器上，由宿主机负责 SSH 和防火墙，容器只需要对自己的运行时文件、日志和数据有写权限。Docker 端口映射发生变化，就有必要从外部重新检查宿主机。

进行数据包过滤时，我在 FreeBSD、DragonFlyBSD 和 OpenBSD 上使用 PF，NetBSD 上使用 NPF，OmniOS 上使用 IPFilter。我会单独检查 IPv6。正常工作的 IPv4 规则并不能说明 IPv6 上有哪些服务可以被访问。

## 与备份一起保留的内容

我记录旧指纹、服务定义、身份密钥与家族密钥的保存位置，以及怎样恢复以前的可执行程序。备份经过加密并放在中继之外。在条件允许时，我在维护窗口之前就验证签名的源码校验和并完成构建。把身份迁移到其他安装环境之前，我先停止旧进程。

完成之后，我检查启动引导，使用 Tor 分别经由每个公布的地址建立连接，并比较指纹。我到目录里查找新描述符，重启后再次核实。[源码更新机器人]({{< relref path="posts/tor-source-update.md" lang="en" >}})负责容器项目的固定源码版本，而各台原生系统上的升级还由我分别完成。

## 中继网络发生了哪些变化 {#how-the-fleet-has-changed}

我留着2026年7月的这两张截图，因为在当时，六种操作系统已经让我觉得不少了。每重新构建一次，我就更加赞同 Tor Project 的建议：选择自己了解的系统。[^tor-platform-diversity]

<div class="post-figure-pair">
{{< post-figure src="images/posts/linux-bsd-sunos/aroi-champion-rankings.png" alt="AROI Champion Rankings 列出了 relays.brokenbotnet.com 的八项排名，其中 Diversity All-Rounder 和 OS Polyglot 均为第一名" >}}
relays.brokenbotnet.com 的八项 AROI Champion 排名，其中总多样性和操作系统覆盖广度均为第一名。
{{< /post-figure >}}
{{< post-figure src="images/posts/linux-bsd-sunos/aroi-os-polyglot-ranking.png" alt="AROI OS Polyglots 表中，relays.brokenbotnet.com 以六种不同的操作系统位列第一" >}}
这份快照的 OS Polyglots 排名中，relays.brokenbotnet.com 在平台广度上位列第一。
{{< /post-figure >}}
</div>

到了12月13日，[1AEO 运营者页面](https://web.archive.org/web/20261213062956/https://metrics.1aeo.com/relays.brokenbotnet.com/)已经统计到十种操作系统。我写了一篇[如何在 Haiku、GNU/Hurd 和 SerenityOS 上运行 Tor 的文章]({{< relref path="posts/haiku-hurd-serenity.md" lang="en" >}})，其中也提到那次我无法登录客户机，但 Tor 自己跑完了测试的经历。

2026年12月18日，[1AEO 的表格](https://metrics.1aeo.com/misc/aroi-leaderboards#platform_breadth)统计出了15个 Tor 平台名称。差异来自[中继卡片上的那五个名字]({{< relref path="posts/shinobi-utsusemi.md" lang="en" >}}#the-other-four-icons)。实际升级时，我仍然保留十种操作系统的笔记。

{{< post-figure src="images/posts/linux-bsd-sunos/os-polyglots-2026-12-18.png" alt="2026年12月18日的 OS Polyglots。Shinobi Relays 以15个平台名称和236.8 Mbit/s 的带宽容量排名第一。" class="post-figure--terminal" >}}
2026年12月18日的 OS Polyglots 榜单。17台公开中继中有三台报告为 Linux，其他14台分别报告了不同的平台名称。
{{< /post-figure >}}

{{< post-figure src="images/posts/linux-bsd-sunos/non-linux-powerhouses-2026-12-18.png" alt="2026年12月18日的 Non-Linux Powerhouses。Shinobi Relays 有14项被归为非 Linux，位列第三。" class="post-figure--terminal" >}}
第三行和第四行都是14。这里统计的是中继数量，而上一张表统计的是不同平台名称的数量。
{{< /post-figure >}}

{{< post-figure src="images/posts/linux-bsd-sunos/diversity-2026-12-18.png" alt="2026年12月18日的 Diversity All-Rounders。以88分位列第一，覆盖16个国家或地区、15个平台名称、12个自治系统及17台中继。" class="post-figure--terminal" >}}
[多样性分数]({{< relref path="posts/diversity-first.md" lang="en" >}})仍是满分100分中的88分。中继仍然分布在原来的16个国家或地区及12个自治系统上。
{{< /post-figure >}}

## 参考资料

[^tor-platform-diversity]: Tor Project，[“Technical Considerations: Choosing an Operating System”](https://web.archive.org/web/20260520034931/https://community.torproject.org/relay/technical-considerations/)。

- Tor Project，[“How to Verify Tor Source Code”](https://web.archive.org/web/20260611184227/https://support.torproject.org/little-t-tor/getting-started/verifying/#bsd-linux)
- Tor Project，[“Expectations for Relay Operators”](https://web.archive.org/web/20260529215252/https://community.torproject.org/policies/relays/expectations-for-relay-operators/)
