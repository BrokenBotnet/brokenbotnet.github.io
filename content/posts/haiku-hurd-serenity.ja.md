---
title: "Haiku、GNU/Hurd、SerenityOS で Tor リレーを動かす"
seo_title: "Haiku、GNU/Hurd、SerenityOS での Tor リレー運用"
date: 2026-12-13T15:15:00+09:00
lastmod: 2026-12-18T22:13:00+09:00
description: "サンティアゴ、メキシコシティ、サンパウロにある3台の Tor リレー。停止したワーカーのパイプの調査、Hurd のテストからの復旧、そして Midori を SerenityOS に移した経緯。"
summary: "Haiku では Tor が100%まで進んだのに応答しなかった。Hurd では SSH が応答しなくなった一方で、Tor は動き続けた。その後 SerenityOS を試した。"
image: "images/posts/haiku-hurd-serenity/cover.jpg"
image_alt: "タマネギ形の月の前を飛ぶコンドルと、Haiku の葉、ヌー、SerenityOS の Ladyball を表示した3台の端末"
thumbnail: "images/posts/haiku-hurd-serenity/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "Haiku", "GNU/Hurd", "SerenityOS", "operations"]
toc: true
draft: false
---

ふたつのターミナルを開いていた。Haiku のマシンで Tor が `Bootstrapped 100% (done): Done` と表示したところだった。Debian のマシンからは IPv4 と IPv6 のどちらでもリレーに接続できる。ところが TLS ハンドシェイクがタイムアウトするまで、じっと待つことになった。

数日後、GNU/Hurd では逆の問題が起きた。Tor がまだ動いているかを確認したくても、SSH で再接続することすらできない。ところが Tor はテストをすべて終え、結果をディスクに残してくれていた。

{{< post-figure src="images/posts/haiku-hurd-serenity/cover.jpg" alt="丘に置かれた3台の端末の上を飛ぶコンドル。端末には Haiku の葉、ヌー、SerenityOS の Ladyball。" class="post-figure--wide" >}}
サンティアゴの [Kondoru](https://metrics.1aeo.com/relay/CFF616271A0DD35972178EAADA4EEB7BAD46FB57/)、メキシコシティの [Saboten](https://metrics.1aeo.com/relay/BE4BC9C6B08AA3124D1ABFA2B1DBE08755D8719B/)、サンパウロの [Midori](https://metrics.1aeo.com/relay/01DBD999270E5F730AF584BAA89E8328E0F3947F/)。右端にある Katalin Kult の [Ladyball](https://man.serenityos.org/man1/Applications/About.html) は、SerenityOS ならではの陰陽だ。
{{< /post-figure >}}

すでに [Linux、各種 BSD、SunOS で Tor を動かしていた]({{< relref path="posts/linux-bsd-sunos.md" lang="en" >}})。その下にあるネットワークスタックを変更したら何が壊れるのか、見てみたかった。

## Haiku · ShinobiKondoru

[Kondoru][kondoru] の名前はアンデスコンドルにちなんでいる。しばらくの間、私にとっては **14、45、100** という数字の方が馴染み深かった。

14% では Tor はリレーとのハンドシェイクをネゴシエートしていた。`fcntl` で非ブロッキングモードを明示的に設定した。45% ではコンセンサスのキャッシュがあり、Tor が必要とする9,551個のマイクロディスクリプタはひとつも取得できていなかった。Libevent の `poll` バックエンドを無効にすると、新規クライアントがブートストラップを最後まで完了できた。その回避策はビルドに残したため、他の修正後にも必要だったかどうかは分からない。

次は100%の問題だった。リモートの TLS クライアントは ClientHello を送信済みだ。なぜ Tor がそれを読み込まないのだろう。

### 空のパイプと正のエラー

`strace` には、パイプから32バイトを読み込もうとする同じ処理が繰り返し現れていた。毎回「Operation would block」が返る。これは Tor のワーカーがメインスレッドを起こすためのパイプだった。

見落としていたのは符号だ。この Haiku のビルドでは `EAGAIN` はすでに負の値だった。`-errno` を返すと、正の値になる。パイプを読み尽くすループにとって正の戻り値は何バイトか読めたことを意味する。そこで空のパイプをまた読もうとしていたのだ。

その経路のエラー処理を修正した。次に実行すると Tor は10秒で100%に到達した。その3秒後には、両方の ORPort の自己テストに合格した。Debian マシンからも両アドレスファミリーで TLS 1.3 のハンドシェイクが完了した。

Kondoru の Tor はソースからビルドした。HaikuPorts を利用する方には、ClaireNET の [Ali](https://claire.shoryuken.me/) が [POSIX errno の修正](https://github.com/haikuports/haikuports/pull/15111) を提出してくれた。レビューとマージをしてくれた OscarL と Begasus にも感謝している。

Haiku の権限分離には限界がある。プロバイダー側ではデフォルト拒否のファイアウォールを使い、管理アクセスは信頼するホストに限定し、Tor は別のアカウントで稼働させている。ファイルの整合性をチェックし、暗号化バックアップはマシンの外に保管している。それでもこのリレーは実験的なものとして扱っている。

## GNU/Hurd · ShinobiSaboten

[Saboten][saboten] はすでに FreeBSD で動くリレーだった。VPS、両方のアドレス、フィンガープリントを維持したかった。まず同じマシン上で、512 MB の QEMU ゲストに使い捨てのアイデンティティを与えて実験を始めた。ゲストのエミュレートされた CPU は1基だけ。負荷がかかった状態で時刻を正しく保つことにも少し苦労した。

アクセスの少ないテスト用ポートでは動いた。普段のリレーポートを開いたら、Saboten の場所をすでに知っているすべてのピアから接続が来る。後の実験では FreeBSD の Tor を停止し、ゲストに元のアイデンティティを読み込ませ、ディスクリプタの公開は無効のままにした。ふたつの公開到達性チェックに合格した後、SSH のチェックがタイムアウトし始めた。

### ゲストの停止後に結果を読む

ゲストには各ヘルスチェックの結果をディスクに書き込むようにしていた。復旧によって FreeBSD に戻った後、停止中のゲストを再起動せず、そのディスクを読み取った。

| 保存されていた観測結果 | 値 |
| --- | ---: |
| 完了したヘルスチェック | 21 |
| ゲストでの経過時間 | 916秒 |
| Tor の読み取りカウンターの増加 | 20,165,364バイト |
| Tor の書き込みカウンターの増加 | 16,448,801バイト |

最後のサンプルでも両カウンターは増え続けていた。Tor は15分間のテストに合格していた。SSH はどうやら午後から休暇を取ったらしい。ゲストを確実に管理し、正常にシャットダウンする方法はまだ必要だった。

[ClaireIS](https://metrics.1aeo.com/relay/1DFB48002708ED6C539D383B17FBCE5927C2BFC0/) は Onionoo ですでに `GNU` と報告されていたので、[tor-relays で Ali に質問した](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/K37RGBC57CPLGGXRJDIZSXUGITTEFP4Y/)。ついでに、夜をソケットコードの読解に費やす理由がもうひとつ欲しいとも書いた。Ali は応えて [4つのパッチ](https://github.com/ClaireNET-relays/Hurd/) を提供してくれた。

そのうちふたつが目に留まった。ひとつは pfinet の IPv4 経路キャッシュの4,096項目という上限を引き上げるもの。もうひとつはピアが `accept()` の前に接続をリセットしたときに返すエラーを変えるものだった。`ENOTCONN` が返ると、Tor がひとつの放棄された接続のためにリスナーを閉じてしまう可能性があった。

VirtIO の対応によって VPS 上で Debian GNU/Hurd を直接試せるようになった。その過程で IPv6 のバグを見落とすところだった。実験環境にあった静的な近隣エントリによって、マルチキャストを使う近隣探索が働かなくても通信できていたのだ。ネットワークドライバーのマルチキャスト登録を修正して、近隣キャッシュを空にした状態でテストをやり直した。

12月11日、Saboten はディスクから GNU/Hurd を起動した。元の鍵を確認し、両方のアドレスで外部からリレーをテストして、公開を有効にした。4つのディレクトリオーソリティが `Tor 0.4.9.18 on GNU` と記された新しいディスクリプタを配信した。その後も自力で稼働状態に戻るか確認するため、もう一度再起動した。

## SerenityOS · ShinobiMidori

[Midori][midori] はサンパウロで DragonFlyBSD を動かしていた。[Ali のリレー規模への対応作業](https://github.com/ali-raheem/serenity/tree/91a4a542b30a3f753c7243583c393cfd2388316c) を出発点にして、ローカルで移行を試した。今の CPU 1基と RAM 1 GB でやっていけるか知りたかった。

最初に到達できなかったのはゲートウェイだった。

### 30回の ARP リクエスト

ローカル VM で障害を再現した。ネットワーク受信コールバックが登録される前にフレームが到着することがあった。それらはキューに入るものの、対応する保留中パケット数が増加しなかった。ARP リクエストを30回数えたが、IPv4 トラフィックは皆無だった。

ドライバーが早い段階で到着するフレームを扱う方法を変更し、残ったリクエストを整理した。次のローカルテストでは ARP の応答交換から6ミリ秒後に IPv4 トラフィックが流れた。DragonFly のディスクに手を加えず、VPS で再度 RAM から起動を試みるには十分だった。

### 両ポートは応答しているのにデータ転送が止まる

プライベートな Tor ネットワーク上に Midori のコピーを用意した。あるクライアントは IPv4 の中継リレーとして Midori を使い、もう一方は最初のホップとして IPv6 経由で接続する。どちらも同じ512 KiB のファイルを繰り返しダウンロードし、SHA-256 を確認させた。

IPv6 側は328回の転送の後に停止した。両方のリスナーはプローブに応答し続けていた。

遅延 ACK のタイマーを500 ms から20 ms に短縮し、スタックがセグメント数を数える方法を調整した。再テストでは両クライアントがそれぞれ563回、545回の転送を完了した。プライベートネットワークの約5分間で、検証済みデータ554 MiB だ。これらの数値を公開帯域幅の見積もりには使わない。

### ライブイメージからディスクへ

ライブイメージを VPS から取り外し、DragonFly が元のフィンガープリントを返していることを確認した。ところがディスク版をビルドすると、RAM テストでは見たことのない起動クラッシュが発生した。カーネルの起動処理のもっと早い段階で起動モードをキャッシュするようにしたら、解消した。使い捨てのアイデンティティを使ってディスクからの起動を2回練習した。

本番の移行に備え、スナップショットと暗号化バックアップを用意した。ISO にはリレーの鍵を入れなかった。古いサービスを停止して、インストール前にバックアップとアイデンティティを照合した。現在 Midori は ISO を取り外した状態でディスクから SerenityOS を起動する。SystemServer が Tor を専用のアカウントで起動する。

{{< post-figure src="images/posts/haiku-hurd-serenity/midori-bootstrap.jpg" alt="Midori の SerenityOS コンソール。両方の ORPort の到達性チェックと Tor のブートストラップ100%が表示されている。" class="post-figure--terminal" >}}
2026年12月13日、UTC。04:15:53 に両方の ORPort 自己テストに合格し、04:16:10 に Tor のブートストラップが完了した。
{{< /post-figure >}}

外部から両方のアドレスへ接続し、Tor が返信したアイデンティティ証明書を確認した。どちらも DragonFly で記録していたフィンガープリントと一致していた。tor26 と gabelmoo という2つのディレクトリオーソリティは、同じ署名付き [サーバーディスクリプタ](https://spec.torproject.org/dir-spec/server-descriptor-format.html) を配信した。そのプラットフォームの行には `Tor 0.4.9.18 on SerenityOS` と書かれていた。

### ブートストラップの後に起きたこと

04:00（UTC）のコンセンサスはまだ Midori の DragonFlyBSD のディスクリプタを指していた。tor26 と gabelmoo で再確認した。どちらの06:00のコンセンサスにも Midori のフィンガープリントは含まれていなかった。

[1AEO の運用者ページ](https://web.archive.org/web/20261213062956/https://metrics.1aeo.com/relays.brokenbotnet.com/) の06:15（UTC）更新では、Midori は **SerenityOS** 上で **UP** と表示されていた。06:43 に両方のアドレスをもう一度試した。TCP の接続はそれぞれ約400 ms。TLS はどちらも30秒待ってもハンドシェイクが始まらなかった。

後になって Midori はコンセンサスに戻ってきた。そのタイムアウトには Kondoru で見覚えがあったが、根本原因が同じだったかは分からない。

## 10種類の OS

Saboten と Midori はどちらの移行でもフィンガープリントを維持した。[Kaimon](https://metrics.1aeo.com/relay/0EEE0B1EED5E35E1E3F2575CD0AFF160925FA63F/) は引き続き FreeBSD、[Okami](https://metrics.1aeo.com/relay/38FF19F5014E110F196D4AEB81189B375EDA4530/) は引き続き DragonFlyBSD を動かしている。従って、フリートの OS の数は同じマシンのまま8種類から10種類に増えた。

{{< post-figure src="images/posts/haiku-hurd-serenity/os-polyglots-top-three-2026-12-13.png" alt="OS 10種類、Linux 以外のリレー9台で 1AEO OS Polyglots の1位。" class="post-figure--terminal" >}}
2026年12月13日、[1AEO](https://web.archive.org/web/20261213062826/https://metrics.1aeo.com/misc/aroi-leaderboards#platform_breadth) に *Polyglot Legend* と呼ばれた。それでも Tor の再起動前には自分のメモを確認している。
{{< /post-figure >}}

{{< post-figure src="images/posts/haiku-hurd-serenity/diversity-top-three-2026-12-13.png" alt="Diversity All-Rounders の1位。100点中88点で Diversity Legend の称号。" class="post-figure--terminal" >}}
[2026年12月13日](https://web.archive.org/web/20261213062956/https://metrics.1aeo.com/relays.brokenbotnet.com/) に 1AEO が数えたのは、16か国、12の自律システムにまたがる17台の公開リレー。私は [12月18日の表を7月のランキングと並べて保存した]({{< relref path="posts/linux-bsd-sunos.md" lang="en" >}}#how-the-fleet-has-changed)。
{{< /post-figure >}}

{{< post-figure src="images/posts/haiku-hurd-serenity/non-linux-top-three-2026-12-18.png" alt="2026年12月18日の 1AEO Non-Linux Powerhouses。Shinobi Relays は Linux 以外と分類されたリレー14台で3位。" class="post-figure--terminal" >}}
5日後、1AEO では Non-Linux Powerhouses の3位だった。Kaede に蝉がとまった際に、[なぜ9台から14台に増えたのか]({{< relref path="posts/shinobi-utsusemi.md" lang="en" >}}#where-the-cicada-turned-up-next) を記事にした。
{{< /post-figure >}}

次にリレーを移行するときのために、あの 512 KiB のファイルは取っておく。ポートの確認だけで済ませていたら、IPv6 で転送が途中で止まることには気づかなかったはずだ。

この記事がリレーを動かす助けになったら、どんなことを試したのかぜひ聞かせてほしい。[寄付]({{< relref path="donate.md" lang="ja" >}}) もいつでも歓迎する。リレーを稼働させ続けるためのサーバー費用や帯域幅に充てている。

[kondoru]: https://metrics.1aeo.com/relay/CFF616271A0DD35972178EAADA4EEB7BAD46FB57/
[saboten]: https://metrics.1aeo.com/relay/BE4BC9C6B08AA3124D1ABFA2B1DBE08755D8719B/
[midori]: https://metrics.1aeo.com/relay/01DBD999270E5F730AF584BAA89E8328E0F3947F/
