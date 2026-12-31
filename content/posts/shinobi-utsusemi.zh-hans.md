---
title: "ShinobiUtsusemi 与枫树上的那只蝉"
seo_title: "ShinobiUtsusemi、蝉蜕与 Tor 中继"
date: 2026-12-18T17:35:00+09:00
lastmod: 2026-12-19T09:49:23+09:00
description: "ShinobiUtsusemi 背后的故事，从《源氏物语》里的一袭夏衣，到 ShinobiKaede 中继卡片上的一只金色小蝉。"
summary: "一千年前，空蝉留下了一件夏衣。星期五早晨，她的名字出现在 Tor 描述符里。"
image: "images/posts/shinobi-platforms/cover.png"
image_alt: "显示着发光洋葱的 CRT 显示器上，一只金色蝉紧挨着蝉蜕，周围是红色的枫叶"
thumbnail: "images/posts/shinobi-platforms/cover.png"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "Shinobi", "operations"]
toc: true
draft: false
---

[ShinobiKaede 的中继卡片](https://relays.brokenbotnet.com/#B05A4E4A)里，最小的东西或许最值得花点篇幅解释。那就是 **ShinobiUtsusemi** 旁边那只金色的小蝉。

Kaede（楓）在日语里指枫树。夏天仔细看看树干，你也许会发现一只褐色的干枯蝉蜕仍紧紧抓着树皮，背部裂开了一道口子。那只脱壳而出的蝉，说不定正在隔着几棵树的地方扯着嗓子叫个不停。

日语里，这种空壳有一个名字：[ *utsusemi*（空蝉）](https://kotobank.jp/word/%E7%A9%BA%E8%9D%89-440813)。

{{< post-figure src="images/posts/shinobi-platforms/cover.png" alt="围绕着枫叶的复古显示器上，一只金色蝉和它脱下的空壳" class="post-figure--wide" >}}
一棵枫树给 Kaede，一只蝉蜕给 Utsusemi。
{{< /post-figure >}}

## 一袭夏衣

11世纪初，紫式部在日本宫廷写下了[《源氏物语》](https://afe.easia.columbia.edu/special/japan_600ce_genji.htm)。第三帖的标题便是《空蝉》。

其中一幕写到，源氏夜里进入一位女子的房间。女子悄悄离开，留下了一件轻薄的夏衣。后来，源氏写了一首和歌，将那件衣服比作蝉蜕下的空壳。

我很喜欢这一点：直到今天，我们仍凭她当时唯一留下的东西记住了她。

如果有空，不妨看看[海老名正夫根据这一帖创作的版画](https://allenartcollection.oberlin.edu/objects/37750/the-shell-of-the-locust-utsusemi-from-the-tale-of-genji)。他选了故事中稍早的一个场景：空蝉正在专心下围棋，源氏则在一旁暗中窥看。

## 属于我的小型 BSD

**ShinobiUtsusemi 是我自己为 Tor 中继设计的轻量级、安全导向的 BSD 发行版。** 设计时，我考虑的就是自己租用的那些配置最低的 VPS。我希望采用私有构建、自主开发的闭源管理工具，同时保留直接从上游源码编译 Tor 的自由。

*如果有人攻入运行 Tor 的那个账号，在我发现之前，他能改动些什么？*

这个问题决定了我的默认设置。按我的设计，Tor 可以对自己的数据目录进行写操作，可以读取配置、执行 Tor 二进制文件，却不应该修改两者。该账号没有登录 shell，也无权决定下一次启动什么系统。

<figure class="post-figure">
  <div class="boot-sketch">
    <div class="boot-sketch__title">ShinobiUtsusemi <span>启动设计</span></div>
    <div class="boot-sketch__slots">
      <div><b>A</b><strong>上一个正常镜像</strong>只读 BSD + Tor</div>
      <div><b>B</b><strong>已签名的更新</strong>只读 BSD + Tor</div>
    </div>
    <div class="boot-sketch__check">
      <strong>Tor 启动之前</strong>
      验证镜像签名，然后检查数据卷和中继身份。
      <span>检查失败则停止</span>
    </div>
    <div class="boot-sketch__account">
      <strong>Tor · 专用账号</strong>
      <div><b>只读</b>二进制文件与配置</div>
      <div><b>读写</b>中继密钥与状态</div>
    </div>
  </div>
  <figcaption>两个镜像都能启动中继。密钥存放在独立的数据卷上，切换镜像时保持原样。</figcaption>
</figure>

我会在中继之外构建并签署镜像，这样编译器和签名密钥都不必放在 VPS 上。A 运行期间，由独立的更新程序写入 B。引导加载程序尝试启动 B 一次，如果新系统没有确认启动成功，下次就回到 A。

真正棘手的是，如果机器启动完全正常，数据卷却不见了，该怎么办？这是我最想先测试的情形。我希望自己能够登录进去修复挂载，同时让 Tor 保持停止状态。凌晨三点，我最不想看到的就是错误的指纹旁赫然亮着绿色的“Running”。

这种布局能带来的保护也有极限。Tor 仍然需要访问正在使用的密钥。重新启动 A，不可能让已经被复制的私钥重新变得私密。

## 星期五早晨的 Kaede

星期五，Utsusemi 这个名字出现在 Kaede 的 Tor 描述符中。枫树终于给那只蝉提供了落脚的地方。

12月18日，[ShinobiKaede](https://metrics.1aeo.com/relay/B05A4E4AEB2E5AD92CF882D57162F9EDAAA51815/) 通过了 IPv4 和 IPv6 两项可达性检查。一秒后，Tor 完成了启动引导。05:15 UTC，[服务器描述符](https://spec.torproject.org/dir-spec/server-descriptor-format.html)里出现了我一直在等待的这行信息。

`platform Tor 0.4.9.18 on ShinobiUtsusemi`

我在 [Onionoo](https://metrics.torproject.org/onionoo.html) 查询了同一个指纹。以下是查询的简化版。

```bash
fp=B05A4E4AEB2E5AD92CF882D57162F9EDAAA51815
curl -fsS "https://onionoo.torproject.org/details?lookup=$fp" |
  jq '{relays_published, platform: .relays[0].platform}'
```

```json
{
  "relays_published": "2026-12-18 04:00:00",
  "platform": "Tor 0.4.9.18 on Linux"
}
```

没有蝉。然后我留意到了时间。Kaede 发布描述符时，04:00 UTC 的快照已经是一个多小时前的了。下面是06:00 UTC 快照显示的内容。

```json
{
  "relays_published": "2026-12-18 06:00:00",
  "platform": "Tor 0.4.9.18 on ShinobiUtsusemi"
}
```

下次还是先看时钟上的四位数字，再去核对指纹里的四十位吧 xD

## 其余四个图标 {#the-other-four-icons}

Kaede 保留了原有的昵称和指纹。现在用指纹的前八位就能直接打开它的卡片。和那只蝉一起出现的，还有另外四个图案。

[Busouge](https://relays.brokenbotnet.com/#CA7E23C4) 和 [Houou](https://relays.brokenbotnet.com/#7E87EC2F) 是一组有趣的搭配。[QNX](https://qnx.software/en) 与 [Redox](https://www.redox-os.org/) 都使用微内核。前者来自实时系统领域，后者则是用 Rust 编写的类 Unix 操作系统。

[Hasu](https://relays.brokenbotnet.com/#586AD06C) 上的菱形代表 [Apache NuttX](https://nuttx.apache.org/)，一款面向嵌入式设备的实时操作系统。[Washi](https://relays.brokenbotnet.com/#9F085BE2) 上的猫则代表 [Sortix](https://sortix.org/)。关于 Sortix，我最喜欢的一点是它的项目网站就运行在 Sortix 自己的系统上。

## 不用 root 启动 Kaede

有一次，我在 [FreeBSD]({{< relref path="posts/linux-bsd-sunos.md" lang="en" >}}#freebsd--check-as-the-right-user) 上以 root 身份执行 Tor 配置检查，结果 Tor 抱怨数据目录有问题。目录本来就应该属于 `_tor`，而且当时确实如此。只是我用错了账号。

Kaede 上的 `tor --verify-config` 和中继进程都以同一个非特权账号运行。我还检查了 [no new privileges](https://www.kernel.org/doc/html/latest/userspace-api/no_new_privs.html) 是否启用。如果 Tor 启动其他程序，setuid 位或文件能力也不能让它获得额外的权限。

我对比了星期五重启前后的 Tor 二进制文件、配置文件和指纹文件的校验和。三者均一致。两个 ORPort 都在05:15:34 UTC 通过了自检。

## 那只蝉后来又出现在哪里 {#where-the-cicada-turned-up-next}

12月18日，[1AEO](https://metrics.1aeo.com/relays.brokenbotnet.com/) 检测到了这五个平台名称。同样是17台公开中继，现在共报告了15种不同的 Tor 平台名称。中继网络的宿主操作系统仍然是十种。

{{< post-figure src="images/posts/shinobi-platforms/os-polyglots-top-three-2026-12-18.png" alt="1AEO OS Polyglots，2026年12月18日。Shinobi Relays 以15种报告的平台名称排名第一。" class="post-figure--terminal" >}}
2026年12月18日的 1AEO *Polyglot Legend* 表。[完整排名]({{< relref path="posts/linux-bsd-sunos.md" lang="en" >}}#how-the-fleet-has-changed) 还列出了带宽数据。
{{< /post-figure >}}

{{< post-figure src="images/posts/shinobi-platforms/champion-rankings-2026-12-18.png" alt="2026年12月18日 1AEO 的八项排名，其中 Diversity All-Rounder 和 OS Polyglot 均为第一名，Non-Linux Powerhouse 为第三名。" class="post-figure--terminal" >}}
[运营者页面](https://metrics.1aeo.com/relays.brokenbotnet.com/)上，我们在 Jurisdiction Globetrotter 和 Frontier Builder 两项的排名仍然是第二。Non-Linux Powerhouse 则从12月13日的第七名升到了五天后的第三名。
{{< /post-figure >}}
