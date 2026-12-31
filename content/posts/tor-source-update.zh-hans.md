---
title: "我是怎样让 Tor Guard Relay 保持更新的"
seo_title: "Tor Source Update：为 Tor Guard Relay 检查 Tor 新版本"
date: 2026-12-13T11:00:00+09:00
description: "Tor Source Update 如何发现 Tor 0.4.9.18、验证源码压缩包，并在发起拉取请求之前检查八个已发布的镜像。"
summary: "Tor 0.4.9.18 先出现在发布服务器上，我还没在下载页面看到它，机器人就已经准备好了两行待审查的改动。"
image: "images/posts/tor-source-update/cover.jpg"
image_alt: "一只发条机器人透过放大镜检查洋葱形封印"
thumbnail: "images/posts/tor-source-update/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "Docker", "GitHub Actions", "automation", "self-hosting"]
toc: true
draft: false
---

我去找 Tor 0.4.9.18 时，下载页面显示的还是上一个版本。但发布服务器上已经有了[源码压缩包](https://dist.torproject.org/tor-0.4.9.18.tar.gz)、[校验和](https://dist.torproject.org/tor-0.4.9.18.tar.gz.sha256sum)，以及[校验和文件的签名](https://dist.torproject.org/tor-0.4.9.18.tar.gz.sha256sum.asc)。

我的机器人就是从那里查找新版本的。这次它创建了[拉取请求 #218](https://github.com/r3bo0tbx1/tor-guard-relay/pull/218)。[全部改动](https://github.com/r3bo0tbx1/tor-guard-relay/commit/4c341f22c8e642acbcc18adb71d2274347919652)只有 `build/tor/source.json` 里的两行：版本从 0.4.9.17 升到了 0.4.9.18，SHA-256 校验和也更新了。签名密钥的指纹没变。

{{< post-figure src="images/posts/tor-source-update/cover.jpg" alt="小小的发条机器人正在检查洋葱形火漆封印" class="post-figure--wide" >}}
过去我都是手动改这两行。
{{< /post-figure >}}

## 为什么开始检查上游版本

在 [Tor Guard Relay v2.2.1]({{< relref path="posts/v2.2.1.md" lang="en" >}}) 之前，我只能等 Alpine 提供需要的 Tor 软件包。现在，每种 Alpine 基础镜像都直接从上游源码构建 Tor。这也给我增加了一项工作：每次 Tor 发布新版本，我都得先发现它、确认谁签了名，再更新所有构建流程读取的那份文件。

[**Tor Source Update**](https://github.com/apps/tor-source-update) 就是拉取请求里出现的 GitHub App。真正的检查逻辑都在代码仓库里，不安装这个应用也能查看。

{{< post-figure src="images/posts/tor-source-update/github-app.png" alt="GitHub 上的 Tor Source Update 应用，列出了发行版签名验证、防降级保护和单一草稿拉取请求等功能" class="post-figure--terminal" >}}
应用负责创建和更新草稿。我仍然亲自审查并批准。
{{< /post-figure >}}

## Tor 签的是哪个文件？

[定时工作流](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/.github/workflows/security.yml)每六小时运行一次，在整点过后的第23分钟执行。我也可以手动触发它。定期检查会到 [dist.torproject.org](https://dist.torproject.org/) 找版本号由四段数字组成的最新稳定版本，跳过预发行版。多数时候不需要做任何事。

值得留意的是文件名的结尾。这个版本的签名后缀是 `.tar.gz.sha256sum.asc`，说明它签署的是校验和文件。源码压缩包本身还需要进一步验证。

1. [验证程序](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/build/tor/source.py)把仓库中保存的发行版签名公钥导入临时 GnuPG 密钥环，并关闭自动获取密钥的功能。
2. 验证签名后，将完整的签名密钥指纹与已批准的签名者核对。如果发现新密钥，我必须参照 [Tor 的验证说明](https://support.torproject.org/little-t-tor/getting-started/verifying/)进行审查。
3. 在经过身份验证的校验和文件中找到与压缩包名称完全相符的条目，再计算下载的压缩包的哈希值，比较两者是否一致。

构建程序解压源码之前，还会根据已审查的固定版本配置再次验证。星期二的检查成功了，并不能证明星期五启动的构建程序下载了什么。

## 为什么一次更新要检查八个镜像？

假设仓库里记录的是 0.4.9.17，机器人发现了 0.4.9.18，但用户正在拉取的某个镜像里已经是 0.4.9.19。如果合并这个改动，反而可能让他们降级。

[更新脚本](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/scripts/release/update-tor-source.py)会检查 Docker Hub 和 GitHub Container Registry。两个仓库都有 AMD64 和 ARM64 架构的 stable、edge 镜像，加起来就是八项检查。

脚本先解析各个镜像的摘要，再检查镜像内的 Tor 版本。如果无法核实全部八个镜像，或者其中某个镜像有更新的 Tor 版本，就停止提出更新。两个渠道使用同一个固定的 Tor 源码版本，这里的 *edge* 指的是 Alpine 基础镜像。

## 我点个赞会发生什么

机器人始终只在 `build/tor-source-update` 分支上保留一个草稿。我先读上游的变更日志以及面向中继运营者的指导，如果认可这次改动，就在机器人针对当前修订版本发表的审批评论下点个 👍。

在拉取请求描述上点赞不算批准，其他人的点赞也不算。如果机器人用更新的版本刷新了草稿，我必须重新审查新的修订。

下一次定时或手动运行时，[合并代码](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/scripts/release/propose-tor-update.py)会检查批准记录、必需的检查结果，以及即将合并的确切提交。全部吻合后，才会将草稿标记为可审查并压缩合并。

## 正在运行的中继会发生什么变化？

合并拉取请求不会改变正在运行的容器。[发布工作流](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/.github/workflows/release.yml)先构建和测试镜像，再发布。我可以更新镜像中的 Tor，而不必改动项目的 Git 发行版标签。

之后仍然需要我自己拉取更新的镜像，并保留原有的数据卷重新创建容器。假设容器名为 `onion-relay`，我会检查以下两项。

```sh
docker exec onion-relay tor --version
docker exec onion-relay cat /usr/share/tor/source.json
```

第一条命令显示已安装的 Tor 版本；第二条则显示构建时使用的源码版本、校验和及签名者。

机器人帮我发现了 0.4.9.18，但我还是花了一个周末在 BSD 上编译这个版本。毕竟，我还没教会它照顾[其余的中继]({{< relref path="posts/haiku-hurd-serenity.md" lang="en" >}})。
