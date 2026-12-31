---
title: "从 MyFamily 迁移到 Happy Families"
seo_title: "将 Tor 中继从 MyFamily 迁移到 Happy Families"
date: 2026-03-02
lastmod: 2026-10-30
description: "Tor 基于密钥的 Happy Families 设计如何取代脆弱的指纹列表，以及如何在保持家族完整性的前提下迁移。"
summary: "MyFamily 让每台中继重复维护一份越来越长的指纹列表。Happy Families 则以共享的密码学家族身份取代了这种记账式管理。"
image: "images/posts/happy-families/cover.jpg"
image_alt: "三台发条电脑聚在一把黄铜钥匙周围，钥匙柄是一颗紫色洋葱"
thumbnail: "images/posts/happy-families/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "happy-families", "operations", "cryptography"]
toc: true
draft: false
---

{{< release-update page="posts/v2.2.1" label="Tor Guard Relay v2.2.1 已发布" >}}搭载 Tor 0.4.9.15+。升级检查涵盖中继、家族及传输方式的身份。我仍会将离线主密钥与数据目录和配置分开备份。{{< /release-update >}}

运行一台 Tor 中继不需要家族元数据。同一位运营者运行多台中继，就需要了。

Tor 客户端必须避免在同一条线路上的多个位置选择由同一运营者控制的中继。家族声明为网络提供了做出这个判断所必需的信息。

多年来，运营者一直用 `MyFamily` 来表达这种关系。每台中继都要列出自己所属家族中其他中继的指纹。这种方式有效，但随着中继网络规模增大，运维成本也不断增长。

{{< post-figure src="images/posts/happy-families/cover.jpg" alt="三台发条电脑聚在一把黄铜钥匙周围，钥匙柄是一颗紫色洋葱" class="post-figure--wide" >}}
Happy Families 用共享、可通过密码学验证的家族身份取代了重复维护指纹列表的工作。
{{< /post-figure >}}

## 为什么 MyFamily 变得脆弱

新增一台中继就意味着需要更新其他所有中继；移除一台也要再做一次。同一个家族中，只要遗漏了一个指纹，或者有一台中继的配置没有跟上，家族声明就可能不完整。

这种扩展问题还会影响目录数据。Tor 的第321号提案说明了指纹列表如何以平方数量级增长，并占据描述符的相当大一部分。[^proposal-321]

运维层面的问题很简单：一个家族应该是一个身份，而不是多份必须保持完全一致的列表。

## Happy Families 改变了什么

Happy Families 引入了一枚密码学家族密钥。每台参与中继通过家族身份来证明其成员资格，配置中则包含从密钥派生而来的 `FamilyId`。

对于运营者，这需要 Tor 0.4.9.2-alpha 或更高版本。生成的 `FamilyId` 采用 base64 编码，而不是全大写的 base32 指纹。小写字母以及 `/` 等字符都可能是合法的组成部分。[^family-id-guide]

家族关系不再是“这些是我记得列出的所有指纹”，而是“这个中继持有该家族的密钥材料，并公布可验证的证书”。

这样省去了大部分维护指纹列表的工作，但同时引入了一枚必须妥善保护的秘密密钥。

## 像保护身份密钥一样保护家族密钥

`.secret_family_key` 文件应该和中继身份备份放在一起，而不是放在公开仓库或普通的配置管理变量里。

每台参与中继都需要同一枚家族密钥和匹配的 `FamilyId`。一旦丢失这枚密钥，就要生成新的家族身份，并协调全体中继的替换工作。密钥泄露则会造成另一种问题：持有密钥的人可能能够冒充家族成员。

我的规则如下：

1. 只生成一次密钥。
2. 保留离线备份。
3. 通过受保护的渠道传输。
4. 以严格的所有权设置和权限保存。
5. 记录哪些中继已接收密钥。
6. 部署完成后核实网络上公布的家族状态。

## 在 tor-guard-relay 中生成密钥

容器包含一个封装 Tor 密钥生成命令的 `gen-family` 辅助工具：

```sh
docker exec tor-relay gen-family MyRelays
```

该工具打印 `FamilyId` 配置行以及生成的密钥路径。持久保存的密钥位于 Tor 数据目录下：

```text
/var/lib/tor/keys/MyRelays.secret_family_key
```

向另一台中继分发密钥时，先将其提取到受保护的临时目录，再通过安全的传输渠道传送：

```sh
umask 077
family_transfer_dir=$(mktemp -d)
docker cp tor-relay:/var/lib/tor/keys/MyRelays.secret_family_key "$family_transfer_dir/MyRelays.secret_family_key"
chmod 600 "$family_transfer_dir/MyRelays.secret_family_key"
```

目标中继需要把密钥存放在自己的持久化 Tor 数据卷中。文件属主必须与容器内的 Tor 用户匹配。

这里用于传输的副本是明文密钥材料，不是加密备份。确认传输成功后，应移除临时副本。若用于恢复，请遵循 [v2.2.0 文章](/2026/10/10/v2.2.0/#encrypted-recovery-belongs-beside-deployment)中完整的加密备份创建、验证和恢复流程，并单独保管用于归档解密的身份密钥。不要仅仅为了分发一枚共享家族密钥，就恢复另一台中继的完整身份。

`gen-family --show` 显示本地密钥文件和配置的 `FamilyId`。它是一项检查辅助手段，而不是独立的密码学证明，不能证明手动填写的值确实是从显示的秘密密钥派生的。

## 分阶段迁移

相比一次性替换整个中继网络，我更倾向于分阶段调整。

### 1. 盘点现有家族

记录每台公开中继的指纹，并确认现有的 `MyFamily` 声明一致。迁移不应该延续本来就有问题的家族配置。

### 2. 备份身份和配置

备份每台中继的身份密钥、实际生效的 `torrc`，以及新生成的家族密钥。在执行任何变更之前，测试归档是否包含预期的文件。

### 3. 分发家族密钥

将同一枚密钥放在每台参与中继上，使用正确的路径、属主、属组和权限模式。容器外的文件系统约定可能不同，尤其是在 Linux、BSD 和 SunOS 宿主机之间。

### 4. 添加 FamilyId

在每台参与中继上添加准确的生成配置行：

```torrc
FamilyId <generated-family-id>
```

密钥文件名与 `FamilyId` 必须描述同一个家族。

### 5. 迁移期间保留 MyFamily

tor-guard-relay 可以在挂载的 `torrc` 中同时保留两种声明，也可以通过 `TOR_FAMILY_ID` 和 `TOR_MY_FAMILY` 来生成它们。`TOR_FAMILY_ID` 接受 Tor 所规定的43字符、无填充的精确 base64 值。相比过早删除旧声明，按照 Tor Project 建议的过渡期保留两者更有意义。

### 6. 验证后再继续

先重启一台中继，检查它的日志和本地状态：

```sh
docker exec tor-relay gen-family --show
docker exec tor-relay status
```

然后确认网络上公布的信息，再处理下一台。服务器描述符应该包含 `family-cert`，Onionoo 或微描述符数据应当显示预期的 `family_ids`。进程重启成功并不能证明家族证书已经正确到达网络。

### 7. 不拆散家族地轮换密钥

轮换家族密钥也是一项分阶段操作：

1. 生成替代密钥。
2. 在每台参与中继上同时添加新的和旧的 `FamilyId`。
3. 等待几天，让描述符和目录数据传播出去。
4. 确认整个中继网络上的两种身份都能如期显示。
5. 只有在传播和验证结束后，才删除旧身份。

在过渡期内存在多行 `FamilyId` 是刻意设计的。如果在所有中继上立即替换旧身份，可能造成原本可以避免的一段时间，让各中继对家族成员资格的判断不一致。[^family-id-guide]

## 值得提前考虑的故障模式

- **某台中继使用不同的密钥：** `FamilyId` 看起来可能有效，但这台中继实际属于另一个密码学家族。
- **属主设置错误：** 密钥虽然位于预期路径，Tor 却无法读取。
- **容器的临时路径：** 替换容器时密钥丢失，因为它从未存放在持久化数据卷中。
- **强制覆盖：** 替换家族密钥必须协调向每台中继重新分发。
- **部分部署：** 过渡期内有些中继只采用旧声明，有些已采用 Happy Families，因此细致验证非常重要。
- **未经验证的本地显示：** `gen-family --show` 可以确认磁盘上存在什么，却不能证明公布的每一张证书都与它相符。

## 不只是让配置变短

主要收益不在于 `FamilyId` 比指纹列表短，而是家族成员关系不再依赖运营者重复维护信息，转而以可验证的身份为依据。

这既能减缓描述符膨胀，也能消除一类配置漂移问题，但同时提高了密钥管理的重要性。只有像维护各台中继的身份密钥一样对待家族密钥，Happy Families 才真正更容易维护。

## 参考资料

[^proposal-321]: Tor Project，[“Proposal 321: Better Performance and Usability for the MyFamily Option”](https://web.archive.org/web/20260623145223/https://spec.torproject.org/proposals/321-happy-families.html)。
[^family-id-guide]: Tor Project，[“Relay Family IDs”](https://web.archive.org/web/20260515152914/https://community.torproject.org/relay/setup/post-install/family-ids/)。
