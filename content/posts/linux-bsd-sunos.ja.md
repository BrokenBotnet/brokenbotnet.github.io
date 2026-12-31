---
title: "Linux、BSD、SunOS で Tor リレーを運用する"
seo_title: "Linux、BSD、SunOS にまたがる Tor リレーの運用"
date: 2026-04-07
lastmod: 2026-12-18T22:13:00+09:00
description: "Debian、Alpine、FreeBSD、OpenBSD、NetBSD、DragonFlyBSD、MidnightBSD、OmniOS での Tor のビルド、再起動、復旧。"
summary: "NetBSD の chroot、MidnightBSD の2つのルーティングテーブル、そして root で実行したために失敗した FreeBSD の権限チェック。"
image: "images/posts/linux-bsd-sunos/cover.jpg"
image_alt: "ペンギン、BSD デーモン、昇る太陽が映る3台のモニターの上で眠る黒猫"
thumbnail: "images/posts/linux-bsd-sunos/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "linux", "BSD", "MidnightBSD", "SunOS", "operations", "self-hosting"]
toc: true
draft: false
---

FreeBSD で root として設定を確認したところ、Tor がデータディレクトリにアクセスできないと訴えた。ディレクトリの所有者は意図したとおり `_tor` だった。チェックするときにサービスアカウントを使っていなかったせいだ。

NetBSD では3か所の起動設定から、ふたつの異なる答えが出てきた。最後の設定は 0.4.9.17 を指していたが、ずっと問題なく動いていたプロセスは、パッチリリース2つ分古いバージョンだった。

今はそういったことを記録するようにしている。新しい Tor のリリースが出たときに、どのバイナリが稼働中なのか、再起動後に起動するのはどれか、そのリレーが鍵をどこに置いているのかを知っておく必要があるからだ。

{{< post-figure src="images/posts/linux-bsd-sunos/cover.jpg" alt="ペンギン、BSD デーモン、昇る太陽が映る3台のモニターの上で眠る黒猫" class="post-figure--wide" >}}
MidnightBSD の担当は猫。
{{< /post-figure >}}

## まずどこを確認するか

これは [Shinobi Relays](https://relays.brokenbotnet.com/) で私が使っている構成だ。ソースビルド、パッケージ、ローカルの起動スクリプトでは同じファイルでも配置先が異なることがある。再構築の前に稼働中のサービスと、実際に使っているデータディレクトリを確認している。

| プラットフォーム | サービス | Tor ユーザー | torrc | データ / 鍵 |
| --- | --- | --- | --- | --- |
| Debian | `systemd` | `debian-tor` | `/etc/tor/torrc` | `/var/lib/tor` (`keys/`) |
| Alpine | Docker | `tor` (UID 100) | `/etc/tor/torrc` | `/var/lib/tor` (`keys/`) |
| FreeBSD | `service` / rc.d | `_tor` | `/usr/local/etc/tor/torrc` | `/var/db/tor` |
| OpenBSD | `rcctl` | `_tor` | `/etc/tor/torrc` | `/var/tor` |
| NetBSD | rc.d | `tor` | `/usr/pkg/etc/tor/torrc` | `/var/db/tor`, `/var/chroot/tor/keys` |
| DragonFlyBSD | rc.d | `_tor` | `/usr/local/etc/tor/torrc` | `/var/db/tor` |
| MidnightBSD | rc.d | `tor` | `/usr/local/etc/tor/torrc` | `/var/lib/tor` |
| OmniOS / SunOS | SMF | `tor` | `/usr/local/etc/tor/torrc` | `/var/lib/tor` |
{class="platform-paths-table"}

## Linux · 誰がプロセスを動かしているか

私の Debian リレーは `systemd` の管理下で `debian-tor` として動いている。Alpine では Docker で [Tor Guard Relay]({{< relref path="posts/tor-relays-project.md" lang="en" >}}) を `tor` として動かしている。表で見るとパスは同じだが、Alpine の場合はコンテナ内のパスだ。

コンテナを置き換えるときは、`/var/lib/tor` にどのボリュームがマウントされているかを確認する。空のデータディレクトリを与えられたまったく正常な新規コンテナは、何の問題もなく新しいアイデンティティを生成してしまう。間違ったボリュームをマウントしたことに、その時点で気づくのは最悪だ。

Debian ではユニットの起動コマンドと、稼働中の PID の実行ファイルを確認する。既存のリレーがトラフィックを処理しているうちに交換用のバイナリをビルドし、新しいバイナリの設定チェックに合格してから再起動すればいい。

## FreeBSD · 正しいユーザーで確認する {#freebsd--check-as-the-right-user}

[ShinobiKaimon](https://metrics.1aeo.com/relay/0EEE0B1EED5E35E1E3F2575CD0AFF160925FA63F/) ではパッケージマネージャーが Tor は 0.4.9.11 にロックされていると報告した。そのとき私はソースから 0.4.9.18 をビルドしている最中だった。rc.d サービスの実行ファイルを見たら、どちらの話も辻褄が合った。

その次に起きたのが冒頭の権限エラーだ。所有権を変更していたら、動作していた設定を壊すところだった。比較するべきだったのは手動で指定した引数と、サービスが `_tor` を選択するために使う引数だった。

## OpenBSD · アカウントが切り替わる場面

OpenBSD でビルドした Tor は `/usr/local/bin` の下にあり、`/etc/tor/torrc` を読み込む。こちらは設定そのものに `User _tor` が書かれている。`doas` 経由でチェックを実行して、起動時と同じユーザー、グループの切り替えを Tor に任せる。あらかじめ非特権ユーザーとしてチェックを開始すると、その切り替え時に失敗することがある。

サービスは `rcctl` で管理する。このマシンの PID ファイルは `/var/tor` の下にある。

## NetBSD · 再起動したとき実際に何が動くのか

[ShinobiHishoken](https://metrics.1aeo.com/relay/5F926760730D0229C2F2D16D0DE0E8A3C2682ED1/) の rc.d スクリプトは上部でコマンドを設定し、ローカルの設定を読み込んで、さらに下で別のコマンドを設定していた。サービスのステータスチェックすら稼働中のプロセスと食い違った。そこでアップグレードを中断し、実際に動いているコマンドを起動スクリプトと比較した。

復旧の観点でさらに重要だったのは `/var/chroot/tor/keys` だ。`/var/db/tor` だけバックアップしていたら、Hishoken のフィンガープリントを維持するために必要な鍵が含まれなかった。

## DragonFlyBSD · 再起動後に IPv6 を復元する

ビルドの依存関係には Ravenports を使い、Tor はソースからコンパイルしている。ディレクトリ構成の大半は FreeBSD で見慣れたものだ。違いが表面化したのは、起動時に IPv6 トンネルを復元しようとしたときだった。

このホストの経路コマンドでは `-inet6` を使う。トンネルの設定は専用の起動スクリプトに置いて、再起動後に経路を再確認する。手作業で起動したインターフェースからは、次に VPS が起動するとき何が起こるかほとんど分からない。

## MidnightBSD · Kuma のためのふたつのルーティングテーブル {#midnightbsd--two-routing-tables-for-kuma}

[ShinobiKuma](https://metrics.1aeo.com/relay/576E77EE584906041FF504592E5C51EE471707A2/) は以前 Debian を動かしていた。MidnightBSD では、ホストがプロバイダーの経路を維持したまま Tor に Hurricane Electric のトンネルを使わせたかった。このシステムで FIB と呼ばれるルーティングテーブルを分離した。

| ルーティングテーブル | 用途 |
| --- | --- |
| FIB 0 | ホストの通常の IPv4 と IPv6 のデフォルト経路 |
| FIB 1 | IPv6 トンネルを含む、Tor のために選択されたルーティングテーブル |

アップグレード後に確認するのは、**稼働中の Tor プロセス** の FIB だ。ログインシェルからどこかに ping を送っても、ホストのデフォルト経路をテストするだけになる。

0.4.9.18 のとき、`mport` にパッケージの更新はなかった。自分が OpenSSL の静的リンクを指定していたため、ソースビルドでは明示的な OpenSSL のプレフィックスが依然として必要だった。ビルドが通った後、再起動直後の何回かのステータス確認では新しいプロセスを確認できなかった。その後 `tor` ユーザーとして現れ、各アドレスにリスナーができた。新プロセスと経路を確認するまで以前のサービスファイルを残していた。

## OmniOS · SMF サービスを追う

[ShinobiShishi](https://metrics.1aeo.com/relay/A24D263E817AA29F4E1F210AC519EF590DB443CD/) では2つのコマンドから始める。

```sh
svcs -p svc:/network/tor:default
svcprop -p start/exec svc:/network/tor:default
```

ひとつ目でサービスの状態と PID が分かる。ふたつ目では Service Management Facility が何を起動するように設定されているかが分かる。そのパスに対して `tor --version` を実行すればディスク上のバージョンが確認できる。ファイルを置き換えたばかりであれば、プロセスの起動時刻や起動時のログの確認も必要だ。

このビルド用の `gtar`、`gmake`、ライブラリの検索パスもメモしている。illumos のシェルの前に座るたびに再発見せずに済む。

## Tor の外側で確認すること

管理用の仕組みは Tor を動かすアカウントと分離している。Alpine のマシンでは SSH とファイアウォールはホスト側が担う。コンテナには自分のランタイムファイル、ログ、データへの書き込み権限だけが必要だ。Docker のポートマッピングを変更したら、ホストを改めて外から確認する。

パケットフィルタリングには FreeBSD、DragonFlyBSD、OpenBSD では PF、NetBSD では NPF、OmniOS では IPFilter を使う。IPv6 側は別に確認する。IPv4 のルールが動作することは、IPv6 でどのサービスに到達できるかを教えてくれない。

## バックアップとともに残すもの

古いフィンガープリント、サービス定義、アイデンティティ鍵とファミリー鍵の場所、以前の実行ファイルを戻す方法を記録している。バックアップは暗号化し、リレーの外に保管する。可能な限りメンテナンス時間に入る前に、署名付きソースチェックサムとビルドを検証する。アイデンティティを別のインストールに移す前に、古いプロセスを停止する。

その後、ブートストラップを確認し、公開したそれぞれのアドレス上で Tor 接続を行ってフィンガープリントを比較する。ディレクトリに新しいディスクリプタが現れたかを確認し、再起動の後にも再確認する。[ソース更新ボット]({{< relref path="posts/tor-source-update.md" lang="ja" >}}) はコンテナプロジェクトの固定ソース情報を管理する。ネイティブのアップグレードは今も別に行っている。

## フリートの変化 {#how-the-fleet-has-changed}

2026年7月の以下のスクリーンショット2枚を残している。当時は OS が6種類あるだけでも多く感じていたからだ。再構築を繰り返すたび、使い慣れたシステムを選ぶようにという Tor Project の助言をありがたく感じる。[^tor-platform-diversity]

<div class="post-figure-pair">
{{< post-figure src="images/posts/linux-bsd-sunos/aroi-champion-rankings.png" alt="AROI Champion Rankings での relays.brokenbotnet.com の8部門の順位。Diversity All-Rounder と OS Polyglot では1位。" >}}
relays.brokenbotnet.com の AROI Champion 8部門の順位。総合的な多様性と OS の多様性では1位。
{{< /post-figure >}}
{{< post-figure src="images/posts/linux-bsd-sunos/aroi-os-polyglot-ranking.png" alt="6種類の OS で relays.brokenbotnet.com が1位になった AROI OS Polyglots の表" >}}
このスナップショットの OS Polyglots ランキングでは、プラットフォームの幅広さで relays.brokenbotnet.com が1位。
{{< /post-figure >}}
</div>

12月13日までに [1AEO の運用者ページ](https://web.archive.org/web/20261213062956/https://metrics.1aeo.com/relays.brokenbotnet.com/) が数えた OS は10種類になった。[Haiku、GNU/Hurd、SerenityOS で Tor を動かすまで]({{< relref path="posts/haiku-hurd-serenity.md" lang="ja" >}}) を記事にした。ゲストにログインできなくなっている間、Tor がテストを完了したときの話も含んでいる。

2026年12月18日の [1AEO の表](https://metrics.1aeo.com/misc/aroi-leaderboards#platform_breadth) では Tor のプラットフォーム名は15になった。その差は [リレーカード上の5つの名前]({{< relref path="posts/shinobi-utsusemi.md" lang="en" >}}#the-other-four-icons) に由来する。アップグレードのためにメモを残している OS は今も10種類だ。

{{< post-figure src="images/posts/linux-bsd-sunos/os-polyglots-2026-12-18.png" alt="2026年12月18日の OS Polyglots。Shinobi Relays がプラットフォーム名15種類、帯域幅容量236.8 Mbit/s で1位。" class="post-figure--terminal" >}}
2026年12月18日、OS Polyglots。公開リレー17台のうち3台が Linux を報告している。他の14台はそれぞれ異なるプラットフォーム名を報告した。
{{< /post-figure >}}

{{< post-figure src="images/posts/linux-bsd-sunos/non-linux-powerhouses-2026-12-18.png" alt="2026年12月18日の Non-Linux Powerhouses。Linux 以外と分類された14台で Shinobi Relays は3位。" class="post-figure--terminal" >}}
3段目と4段目はどちらも14。この表が数えているのはリレーの台数で、前の表が数えているのは異なる名前の数だ。
{{< /post-figure >}}

{{< post-figure src="images/posts/linux-bsd-sunos/diversity-2026-12-18.png" alt="2026年12月18日の Diversity All-Rounders。88点、16か国、15のプラットフォーム名、12の自律システム、17台のリレーで1位。" class="post-figure--terminal" >}}
[多様性のスコア]({{< relref path="posts/diversity-first.md" lang="ja" >}}) は100点中88点のままだった。リレーが分散しているのは変わらず同じ16か国、12の自律システムだ。
{{< /post-figure >}}

## 参考資料

[^tor-platform-diversity]: Tor Project、[「Technical Considerations: Choosing an Operating System」](https://web.archive.org/web/20260520034931/https://community.torproject.org/relay/technical-considerations/)。

- Tor Project、[「How to Verify Tor Source Code」](https://web.archive.org/web/20260611184227/https://support.torproject.org/little-t-tor/getting-started/verifying/#bsd-linux)
- Tor Project、[「Expectations for Relay Operators」](https://web.archive.org/web/20260529215252/https://community.torproject.org/policies/relays/expectations-for-relay-operators/)
