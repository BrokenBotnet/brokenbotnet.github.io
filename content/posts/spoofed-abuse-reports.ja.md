---
title: "3度のサービス停止、2度の再インストール、そして止まっていた Tor リレー"
seo_title: "ShinobiKuma と TCP ポート22の通報"
date: 2026-12-29T23:15:00+09:00
lastmod: 2026-12-31T02:07:10+09:00

description: "ロシアで私が運用する Tor リレーは出口リレーではない。Tor を止めてから約3時間後、そのリレーがポート22をスキャンしたと通報された。パケットと JustHost のネットワーク記録を照らし合わせてみた。"
summary: "VPS を再インストールし、パケットも記録した。それでもまた通報が届いた。キャプチャを止めるのが78分早すぎた。"
image: "images/posts/spoofed-abuse-reports/cover.jpg"
image_alt: "雪をかぶった Kuma が暗い端末のそばで通報を読み、サンクトペテルブルクの空に警告印の押された四つの封筒が飛んでいる。"
thumbnail: "images/posts/spoofed-abuse-reports/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "Shinobi", "operations"]
toc: true
draft: false
---

12月21日20:13（UTC）、私はファイアウォールの二つのカウンターを眺めていた。片方は15、もう片方はゼロ。3分後には21とゼロになっていた。

最初のカウンターは、よそのSSHサーバーからの応答に見えるパケットを数えていた。もう一方は、宛先ポート22への送信パケットのうち、ファイアウォールが遮断したものを数えていた。

Tor は停止していた。サーバーを再インストールしたばかりだった。

{{< post-figure src="images/posts/spoofed-abuse-reports/cover.jpg" alt="雪が降る中、Kuma が静かなコンピューターの隣で通報を読む。足元の通知には冷めたコーヒーの染みがあり、サンクトペテルブルクの空を四つの封筒が横切る。" class="post-figure--wide" >}}
Kuma（熊）は日本語でクマのことだ。クリスマスぐらいは、この熊を冬眠させてやりたかった。
{{< /post-figure >}}

[JustHost](https://justhost.ru/) の提案でパケットキャプチャを始めた。その晩にファイルを送り、自分でもコピーを保管した。最後のパケットが届いたのは21:23:15だった。

次の通報は **22:41:26** のものだった。どうやら私のサーバーはまたポート22をスキャンしていたということらしい。

## 繰り返し届く通報

[ShinobiKuma](https://relays.brokenbotnet.com/#576E77EE) はロシアのサンクトペテルブルクで運用している、出口ノードではない私の Tor リレーだ。Tor とホストのルーティングテーブルを分けて [MidnightBSD で運用したときの記事]({{< relref path="posts/linux-bsd-sunos.md" lang="en" >}}#midnightbsd--two-routing-tables-for-kuma) も書いた。通報対象のIPは `194.87.197.42`。Kuma の [Tor フィンガープリント](https://metrics.torproject.org/rs.html#details/576E77EE584906041FF504592E5C51EE471707A2) は `576E 77EE 5849 0604 1FF5 0459 2E5C 51EE 4717 07A2` だ。

[VXG-NET](https://www.abuseipdb.com/user/169013) から最初の通報があったのは11月26日。JustHost の記録によると、最初の再インストールは11月29日だった。

12月16日に同じアカウントが再び Kuma を通報した。管理画面には二つの通報があったが、サポートによると同一の通報が重複していた。翌日には再インストールを求められることなく制限が解除された。

3日後にまたオフラインになった。[12月20日の JustHost の回答](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/02-Provider-Correspondence/01-JustHost-Response-RU.png) で、見覚えのある日付が並んでいた理由が分かった。三つのうち新しいのは19日のものだけだった。22日に接続を遮断される原因となった通報にも、その三つがすべて再登場した。

[四つの通報](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/06-Recurring-Abuse-Complaint/01-VXG-NET-Report-2026-12-21.webp) を時系列に並べる。以下、時刻はすべて UTC とする。

| VXG-NET の通報 | 時刻（UTC） |
| --- | --- |
| 2026年11月26日 | 13:49:05 |
| 2026年12月16日 | 17:51:42 |
| 2026年12月19日 | 22:23:53 |
| 2026年12月21日 | 22:41:26 |

四つとも通報者 `169013` により *Port Scan* と *Hacking* に分類されていた。コメント全文は句読点まで毎回同じだった。

```text
port=22, indicator_type=N/A
```

スクリーンショットを見る際には注意が必要だ。[21日20:44の時点](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/06-Packet-Capture-and-AbuseIPDB.webp) で API はすでに二人の通報者から **4件**、Abuse Confidence Score は13%と表示していた。VXG-NET によるものはうち3件だけだった。残りの1件は11月26日12:07:16の ICS Labs による *Exploited Host* の通報だった。関連があるかは分からない。[以前のエクスポート](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/03-AbuseIPDB/01-Original-Report-Export.csv) には、その API スナップショットには含まれない2026年7月と2023年3月の記録もある。確認時点で [Spamhaus](https://check.spamhaus.org/results?query=194.87.197.42) に問題は表示されなかった。

## Kuma はポート22で何をしていたのか？

私のSSHサーバーは別のポートで待ち受けていた。ただし、それだけでは VPS がどこに **外向きに** 接続できるかは何も分からない。

Kuma の [出口ポリシー](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/01-Technical-Evidence/05-Tor-Identity-and-Configuration.txt) は `reject *:*` だった。誰も Kuma を Tor の最後のホップとして使い、他人のマシンにSSH接続することはできない。それでも Tor 自体を含め、VPS 上のすべてのプロセスについて調べる必要はあった。

MidnightBSD 4.0.10 では、IPFW のルール `1202` が [44パケット（合計2,640バイト）を遮断](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/01-Technical-Evidence/07-IPFW-Accounting.txt) していた。そのルールのログ記録は20件に制限していた。[個別に確認できた20件](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/01-Technical-Evidence/04-IPFW-Historical-Denials.txt) のうち、18件は NTH302R1、2件は NTH303R1 宛てだった。

[どちらも Tor リレー](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/04-Public-Verification/01-Relay-References.txt) だった。ほかの Tor リレーからの接続を受け付ける ORPort として、両方ともポート22を選んでいた。

Kuma がその二つのアドレスに接続しようとする、ごく普通の理由が見つかった。ただしログでは各パケットを送ったプロセスや、残り24件の宛先は分からない。最も古い遮断記録は12月1日だった。11月の出来事をそれで説明することはできなかった。

通報に記載された宛先と照合したかったのだが、宛先は一つも書かれていなかった。

## OSを入れ直しても、IPは同じ

JustHost はデータを回収するため、24時間だけネットワーク接続を開放してくれた。Tor は停止したまま、TCPポート22への外向き接続を防がなくてはならなかった。新たな通報が届けば再び遮断される可能性があった。

SSH は使えたが noVNC コンソールは保守中だった。12月21日の再インストールは JustHost が対応してくれた。Debian 13 のテンプレートがなかったので Debian 12 を入れ、私が13にアップグレードした。IPv4、IPv6 ともに変わらなかった。

念のため、Kuma へのSSH接続には [二つの踏み台ホスト](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/SX6IGB2BTOEJIPUOULPNA4SH4C4O2OQZ/) を使っている。再インストール後、公開鍵認証のみのSSH、Fail2Ban、永続ログを再設定し、受信通信をデフォルトで拒否するファイアウォールを構成した。

今度はログが上限に達しても数を確認したかった。nftables を設定し、IPv4 と IPv6 の両方で TCPポート22への全送信パケットを遮断してカウントした。レート制限したのはログ出力だけだった。

遮断ルールを入れてから、[ディスクリプタの公開を無効にした状態](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/04-Outbound-TCP22-Blocked.webp) で Tor を短時間起動し、その後停止して自動起動も無効にした。[停止ログ](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/02-Tor-Shutdown-Evidence.txt) によると **19:59:27** だった。こうしてクリスマスの数日前、私は [二つのカウンター](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/05-Firewall-Counters.webp) を見つめることになった。

22:41の通報は Tor を止めてから3時間近く経った後だった。JustHost が通報を受け取ったのは翌朝22日05:42。[Kuma はまた接続を遮断された](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/06-Recurring-Abuse-Complaint/03-JustHost-Investigation-Response.txt)。

再インストールを2回、停止を3回。Kuma の再構築はずいぶん得意になってしまった。本当は運用のほうがしたかった。

## 送った覚えのない問いへの応答

SSH でマシンに接続するとき、通常こちらから SYN というTCPパケットを送る。相手が待ち受けていれば SYN-ACK が返り、こちらが ACK で応答する。SSH の認証に進むよりも前の [3ウェイハンドシェイク](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.5) だ。閉じたポートでは SYN に対して RST（リセット）が返ることもある。

12月21日、相手側のポート22から届いた二つのパケットを、相手のアドレスを伏せて示す。時刻は秒単位に丸めた。

| UTC | Kuma 側ポート | フラグ |
| --- | --- | --- |
| 20:44:24 | 53475 | RST-ACK |
| 20:46:34 | 47635 | SYN-ACK |

どちらについても、こちらから送った対応するパケットを見つけることができなかった。

私のIPアドレスが送信元欄に入ったパケットが、誰か別のマシンに届いたとしよう。応答はどこに行くのか。私のところだ。誰かがその送信元アドレスを偽装したのであれば、それが IP スプーフィングだ。私のところに返ってくる応答はバックスキャッター（反射応答）と呼ばれる。

<figure class="post-figure">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 450 268" width="100%" role="img" aria-labelledby="kuma-flow-title kuma-flow-desc">
  <title id="kuma-flow-title">要求していない応答が Kuma に届く仕組みの一例</title>
  <desc id="kuma-flow-desc">破線は不明な送信者から Kuma のアドレスを使った SYN が相手のポート22に送られるという仮説。実線は Kuma で観測された、ポート22からの SYN-ACK または RST-ACK の向き。最初のパケットは観測していない。</desc>
  <rect width="450" height="268" rx="12" fill="#111e30"/>
  <g font-family="sans-serif" font-size="19" font-weight="bold" text-anchor="middle">
    <rect x="16" y="16" width="418" height="46" rx="8" fill="#302b31" stroke="#efb775"/>
    <text x="225" y="46" fill="#ffd191">不明な送信者</text>
    <path d="M42 63v37" stroke="#efb775" stroke-width="3" stroke-dasharray="6 5"/>
    <path d="m34 97 8 11 8-11" fill="#efb775"/>
    <text x="62" y="91" text-anchor="start" fill="#ffd191" font-weight="normal">Kuma の IP を使った可能性のある SYN</text>
    <rect x="16" y="110" width="418" height="46" rx="8" fill="#223653" stroke="#91b3eb"/>
    <text x="225" y="140" fill="#d9e6ff">相手側 TCP ポート22</text>
    <path d="M42 157v37" stroke="#6be4cd" stroke-width="3"/>
    <path d="m34 191 8 11 8-11" fill="#6be4cd"/>
    <text x="62" y="185" text-anchor="start" fill="#88efdc" font-weight="normal">観測された SYN-ACK または RST-ACK</text>
    <rect x="16" y="204" width="418" height="46" rx="8" fill="#163739" stroke="#6be4cd"/>
    <text x="225" y="234" fill="#c4fff3">ShinobiKuma</text>
  </g>
</svg>
<figcaption>バックスキャッターが発生する仕組みの一例。実線の方向に Kuma に届いたパケットは観測した。破線部分は私の仮説だ。</figcaption>
</figure>

[秘匿化したパケットキャプチャ（PCAP）](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/07-TCP22-Packet-Capture-Redacted-IPv4.pcap) には109個のIPv4パケットがある。ポート22 **から** 来た SYN-ACK が52個、RST-ACK が50個。残り7個は Kuma のポート22 **宛て** の SYN だった。「22」の入ったパケットをすべて数えると、この7個まで混ざりやすい。

この時間帯には TCP/22 に関わる送信IPv4パケットは一つもキャプチャされなかった。公開版では無関係なIPv6レコード24件を除外し、リンク層のアドレスを消去した。[キャプチャの注記](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/08-Packet-Capture-Summary.txt) に正確な時刻と両方のファイルハッシュを記載している。

22:41を含むキャプチャを JustHost に送れたらどんなによかったか。私のキャプチャは78分早く終わっていた。それに nftables のルールのカウンターがゼロでも、そのルールを通った通信についてしか分からない。マシンから生のパケットを送信するあらゆる方法を排除することはできない。

そこで VPS から出ていく通信について、JustHost 側の観測ではどうだったのかを尋ね続けた。

## ほかにも通報を受けている人がいたのか

[Pierre Bourdon が2024年10月に書いた記事](https://delroth.net/posts/spoofed-mass-scan-abuse/) を読んで、delroth が送信スキャンを探すうちに逆方向からリセットが届いているのを見つけた話に覚えがあった。ポート22を使う Tor リレーも調べていた。私にもよく分かる手順だった。

翌月、[gus が Tor Project の調査結果を公表した](https://blog.torproject.org/defending-tor-mitigating-IP-spoofing/)。協調的なスプーフィング攻撃が、出口ノードではないリレーを含む Tor インフラへの苦情を引き起こしていた。コミュニティと InterSecLab、GreyNoise の協力で発信源を追跡し、2024年11月7日に停止させた。この記事を JustHost に送った。ただし、当時の攻撃者と2年後の Kuma の件を結び付ける証拠はなかった。

12月22日、同じ通報者から苦情を受けている人がほかにもいないか [tor-relays に尋ねた](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/thread/CZHZFJYWUTOUVYNTNRIQSZ6OJUZQJRNT/)。

[Marco Moock](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/XOS2B75WIY3SS7C7L6TBVFZJC2EESWHM/) は開いているソケットとファイアウォールのコネクショントラッキングテーブルを確認するよう提案してくれた。すぐそうしたかったが SSH に接続できず、コンソールも停止したままだった。サーバーを遮断してからサーバー内の状況を調べるというのは、少し不便だ。

[ClaireNET の Ali](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/Z75INPFZJFF3XK7LZDU74VQS34LXTVFQ/) も複数の方面から苦情を受けていた。そのケースではプロバイダー自身に送信ポート22を遮断してもらい、バックスキャッターについてのメモを残してもらうことが役立った。私もプロバイダー側の遮断を求めた。

別の運用者 forest は [LowEndTalk の議論](https://lowendtalk.com/discussion/comment/5029074/#Comment_5029074) を教えてくれた。[forest のメーリングリストでの報告](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/XQSK47XSTDS3HNMZN5L3ET7RKIPAMW4V/) によると、JustHost は問題の時間帯に送信ポート22のパケットがないことを確認していた。それらのサーバーは無効なパケットを応答せず破棄していたのに、苦情は続いた。forest が挙げた可能性の一つは、何者かが双方にそれぞれ偽装したパケットを送っていたというものだ。私のキャプチャ中のホストが苦情に関係しているかは、こちらからは分からなかった。

[ENTERNET の IX 接続ネットワークリスト](https://www.enternet.jp/services/ix/members/) には VXG-NET という名前が載っていた。[forest がすでにメールを送っていた](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/D43Y6XA5W2BMJFYJNWO4EEBZFHALNOSB/) 相手は ENTERNET、日本の大学のネットワーク運用センター、別のリレー運用者だったので、私は重ねて連絡するのを控えた。IX のメンバーと AbuseIPDB のアカウントに名前以外の共通点があるかは、まだ分からない。

[George](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/YDIPATZ2ZSM5ZOPBWDK4JOLZA3O72A63/) はスキャンを受けたとされる側にも説明を伝えるよう提案した。相手のログがどのように見えるのか考える助けになった。相手が受信した SYN の送信元に私のIPが正確に記録されていても、こちらに送信記録がないということはあり得る。

クリスマスを Kuma のファイアウォールの書き直しに費やしたとしても、別のネットワーク上の誰かは SYN の送信元に私のIPを入れられる。ファイアウォールが最初に目にするのは、その応答かもしれない。

そこで関係するのが [BCP 38](https://www.rfc-editor.org/rfc/rfc2827) だ。その SYN を転送するプロバイダーは、送信元アドレスを送信者に割り当てた範囲と照合できる。範囲外ならインターネットに出る前に破棄できる。顧客の私にできることは、22:41に Kuma から実際に何が出ていったかを JustHost に確認してもらうことだった。

### ポート22の遮断をそのままにするべきか？

[Roger Dingledine](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/7N3J4WOLAHBXTI7KM7NSOH7Q765RYOE6/) は、自分の IPFW ログですでに示せていた点を指摘した。リレーもブリッジも ORPort に22を使える。恒久的に遮断すると正当なリレー間接続ができなくなったり、ブリッジの到達性確認が遅れたりすることがある。

一時的な遮断は、特にプロバイダーが独立して検証できる場合、通報の調査に役立つ。通常運用時は [Tor の送信フィルターに関するガイダンス](https://support.torproject.org/relays/running/configure-outgoing-filters/) に従うことを勧める。私のトラブルシューティング用ルールをそのままリレーに使わないでほしい。

## 22:41に JustHost が見たもの

クリスマス当日、ようやく自分のキャプチャが捉えられなかった15分間について分かった。JustHost の技術者は **12月21日22:35〜22:50 UTC** を調査していた。下のロシア語の回答では、モスクワ時間の22日01:35〜01:50だ。

{{< post-figure src="images/posts/spoofed-abuse-reports/network-findings-2026-12-25.png" alt="12月25日の JustHost のロシア語の回答。調査した時間帯の送信通信はほとんどなく、ポート22のスキャンも確認されていない。過去3回のポート別データはなかった。" class="post-figure--terminal" >}}
12月25日、JustHost。[私による英訳](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/07-Independent-Network-Investigation/02-JustHost-Network-Findings-EN.txt)。回答本文の時刻はモスクワ時間。
{{< /post-figure >}}

技術者は私の VPS からの **ポート22への送信スキャンを確認しなかった**。送信通信自体もほとんどなかった。送信接続がないのに SYN-ACK や RST-ACK が届くのは、第三者が私のIPを偽装した場合の特徴だと説明した。

重要な時刻について自分のマシンの外から得られた、初めての回答だった。ただし記録の限界も正確に伝えてくれた。11月26日、12月16日、19日には同等のポート別データがなかった。

VPS はまだ遮断されたまま。更新期限は翌日だった。

## 通報メールは誰に届くのか

[JustHost から InterLIR に連絡するよう求められた](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/07-Independent-Network-Investigation/04-InterLIR-Referral-EN.txt)。VPS の支払い先は JustHost なのに、InterLIR はどこから登場したのだろう。

RIPE データベースで `194.87.197.42` を調べた。一つの記録からリンクをたどると、いくつもの組織に行き着いた。

* 上位の [194.87.0.0/16 の割り振り](https://rest.db.ripe.net/ripe/inetnum/194.87.0.0%20-%20194.87.255.255.json) は [Reliable Communications s.r.o.](https://rest.db.ripe.net/ripe/organisation/ORG-RCS23-RIPE.json) に登録されている。国の欄は CZ（チェコ）。私の VPS はロシアにあった。
* より具体的な [194.87.196.0/23 の割り当て](https://rest.db.ripe.net/ripe/inetnum/194.87.196.0%20-%20194.87.197.255.json) には [Baxet Group Inc.](https://rest.db.ripe.net/ripe/organisation/ORG-BGI3-RIPE.json) とメンテナー `interlir-mnt` が記載されている。[abuse 連絡先](https://rest.db.ripe.net/ripe/role/ACRO45564-RIPE.json) をたどると `ripe@interlir.com` になる。
* [RIPEstat](https://stat.ripe.net/data/network-info/data.json?resource=194.87.197.42) では /23 を広報しているのは [AS51659](https://rest.db.ripe.net/ripe/aut-num/AS51659.json)、[LLC Baxet](https://rest.db.ripe.net/ripe/organisation/ORG-LB12-RIPE.json) だった。確認時点の [RPKI 検証](https://stat.ripe.net/data/rpki-validation/data.json?resource=AS51659&prefix=194.87.196.0/23) は Valid だった。AS がその経路を広報する権限を持つことは分かるが、特定のTCPパケットを誰が送ったかは分からない。

これでメールアドレスの理由は分かった。各社の商業的な契約関係までは、レジストリを調べても判断できない。

12月25日、abuse 用のアドレスから署名付きメールを送った。IP、直近の通報時刻、JustHost の調査結果、私のキャプチャを添え、宛先IPとポート、タイムゾーンを含む正確な時刻、元の検知記録、私のサーバーを送信元と判断した根拠を求めた。

JustHost からは返信を転送してほしいと頼まれていた。InterLIR はその手間を省いてくれた。私自身のメールをそのまま JustHost に転送したのだ。

回答は付いていなかった。サポートによると InterLIR の12月22日の苦情には同じ四つの時刻が分単位まで一致し、*Port Scan*、*Hacking*、ポート22が記載されていた。宛先もタイムゾーンもネットワークログもない。AbuseIPDB の通報と照合はできたが、InterLIR がどう入手したのかは分からない。

JustHost も InterLIR に直接、宛先、ポート、時刻、ログと私のIPを特定した根拠を尋ね、苦情の取り下げを要請した。InterLIR から回答がなくても自社のネットワークデータで異議申立てを判断できるという。

### 私のアドレスだけだったのか？

同じアカウントが同じネットワークのほかのアドレスをどの程度通報しているかを知りたかった。クリスマス当日に読むものはこれで決まりだった。

AbuseIPDB で365日を対象に、`194.87.197.0/24` の全アドレス、JustHost のウェブサイトのアドレス7個、Baxet のアドレス1個を調べた。保存した結果は **264アドレス、838件の通報**。VXG-NET からの通報があったのは Kuma のアドレスだけだった。

その /24 を選んだのは私がそこにいたからだ。JustHost のネットワークには調べていない範囲がまだたくさんある。Kuma が狙い撃ちされたかどうかも、これだけではほとんど分からない。

そのサンプル外では、すでに [tor-relays で報告した](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/FXMKS7KSQGW7LFEBIQFHTRUOHWHAZ6WK/) ように、1AEO の出口ノードではないリレー [token](https://metrics.1aeo.com/relay/6AF0FA4268DA70A58D5C97247D9E9377DDDBA0A3/) のアドレス [64.65.62.41 に似た通報があった](https://www.abuseipdb.com/check/64.65.62.41)。そこで見た直近の時刻は12月21日18:26:50だった。

Kuma を別の範囲、できればホストに直接割り振られたアドレスへ移せないかも尋ねた。JustHost ではその拠点のプールから自動的に割り当てるため、特定の範囲や所有者は保証できなかった。問題がリレーの公開アドレスについて回るのなら、新しいアドレスはいつまで役に立つのだろう。

## 3回目の再インストールは免れた

2025年12月から JustHost の顧客だった。すでに数か月分の資金を入れていて、アクセスできない VPS の次の1か月分を支払うところだった。JustHost は更新日を12月26日から1月1日に延ばしてくれた。6日分の延長だ。

12月27日までに [JustHost は苦情を取り下げ、ネットワーク接続を復旧した](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/07-Independent-Network-Investigation/07-JustHost-Final-Decision-EN.txt)。技術者の調査結果で十分だった。再インストールは不要で、InterLIR の回答も必要なかった。違反フラグは自動的に消え、IPや拠点の変更が再びできるようになるとのことだったが、その点は独立に確認していない。

27日に InterLIR のライブチャットで問い合わせると自動受領通知が返った。チケットポータルも試したが、プロフィール入力が必要でチケットは提出しなかった。JustHost が苦情を解決した時点で、求めていた宛先やログはどちらにも届いていなかった。InterLIR 側で何かが解除されたかは確認できていない。

AbuseIPDB のアカウントから削除申請も行った。ファイアウォールの記録を共有し、追加の通報や回答が届くたびに証拠フォルダーを更新した。[通報ポリシー](https://www.abuseipdb.com/reporting-policy) の二点が特に重要だった。送信元が偽装されている可能性が高いものは報告対象外であり、TCP接続については3ウェイハンドシェイクの完了が通報の条件だった。

だから SYN-ACK の **後** に何が返ったのかを知りたかった。相手のマシンは最後の ACK を受け取ったのだろうか。

{{< post-figure src="images/posts/spoofed-abuse-reports/takedown-2026-12-29.png" alt="2026年12月29日、AbuseIPDB が 194.87.197.42 の削除申請を Approved と表示している。" class="post-figure--terminal" >}}
12月29日。[承認メール](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/08-AbuseIPDB-Resolution/01-Takedown-Approval-Email-Redacted.png) で削除が確認できた。[当日の公開検索結果](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/08-AbuseIPDB-Resolution/03-Clean-IP-Status.png) は Abuse Confidence Score 0%、通報なしだった。
{{< /post-figure >}}

[Kuma のIPページ](https://www.abuseipdb.com/check/194.87.197.42) を開いて、読むものが何もないことをこれほど嬉しく思ったことはない。偽装と疑われるパケットがどこから来たのか、誰が送ったのか、何のためだったのかは分からない。承認は VXG-NET が何を観測したか、誰かが故意に誤った通報をしたかを証明するものではない。

## 手の届くところに証拠を残す

最初はログやスクリーンショットを非公開で送っていた。通報が増えるたびに、どの日付について調査済みか、どのOSを使っていたか、どの証拠が何時のものかを説明し直す必要があった。最初の README も、書いたその日の終わりには古くなっていた。

[最初の README](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/01-Technical-Evidence/00-Original-README-2026-12-21.txt) は、元の通報エクスポート、ファイアウォールの抜粋、秘匿化したIPv4キャプチャ、ロシア語のサポート回答と英訳、削除決定と一緒に [Shinobi Public Archive](https://archive.brokenbot.net/) に残している。時刻を照合するなら [タイムライン](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/07-Independent-Network-Investigation/05-Investigation-Timeline-UTC.txt) から見るといい。[フォルダー全体をZIPでダウンロード](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence-2026-12-29.zip) することもできる。

[SHA-256 マニフェスト](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/SHA256SUMS.txt) に [自分の OpenPGP 鍵](/0xB3BD6196E1CFBFB4.asc) で署名した。[分離署名](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/SHA256SUMS.txt.asc) により共有したファイルと一致するか検証できる。秘匿化前の原本は非公開で保管している。

## それでもロシアでリレーを運用したい理由

[12月29日にメーリングリストに返信した](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/WHEZ6BEWHR5TFC3EIKZ65I7YAKMIY73L/) とき、Tor は停止し、VPS の電源も切っていた。今回は自分でそうしたのだ。

JustHost は出口ノードではないリレーを運用できると確認してくれた。再起動した翌日に同じ一行コメントの新たな苦情が届いたらどうなるのか尋ねた。

接続が維持される保証はなかった。また Tor を再起動する前に送信ポート22の遮断が必要だという。ネットワーク制限は自動で、通常はポートスキャンの苦情に対し再インストールを求め、個別に審査する。今後の審査では今回の調査と私のログを添えると言ってくれた。Tor の設定やアイデンティティ鍵のコピーをサーバーの外に保管することも勧められた。

それはよい助言だ。バックアップは暗号化し、復元できることを確認しておこう。今回の経験からもう一つ加えたい。証拠もサーバーの外に保存することだ。ログを最も必要とするときこそ SSH を失うことがある。

ホスティング事業者側であれば、JustHost がしてくれた最も役立つことは、私の VPS の **外側** で15分間の通信を調べたことだ。異議申立てを検討できるだけの期間データを保存し、顧客を再度停止する前にすでに解決済みの項目を確認してほしい。通報する側なら、宛先、タイムゾーン、ハンドシェイクのどこまで見えたかも記載してほしい。両方のタイムスタンプがあれば、私はクリスマスを喜んで照合に費やしたと思う。

VPS を解約するのは十分合理的な選択だ。もう1か月のホスティング費用なら予算を立てられる。しかし、誰かのログにアドレスが現れるたびにマシンを再構築する夜を予定に入れるのはずっと難しい。

[Returning the Favor（恩返し）]({{< relref path="posts/tor-relays-project.md" lang="en" >}}) には、Tor に直接接続できなかったときにブリッジを求めたことを書いた。[ブリッジ](https://bridges.torproject.org/) は公開リレーのアドレスが遮断されているとき、別の入り口を提供してくれる。Kuma のアドレスは公開リストに載っている。サンクトペテルブルクに置いたからといって、ロシアの利用者がその遮断を回避できるわけではない。中継ノードとして、別の入り口から Tor に接続した人の通信をほかのリレー間で運ぶ。

私はその両方を運用している。入り口を必要としていた頃、経路の残りの部分が存在することを当たり前だと思っていたのを覚えている。

[新たなリレー]({{< relref path="posts/diversity-first.md" lang="en" >}}) の置き場所を探す際、国、アドレスを広報している AS、そこで保守できるOSを調べる。サポートの担当者を知っていて、数分でインストールできるネットワークばかりに次のリレーを置くのは簡単だろう。だが、一つの事業者の判断で複数が一度に停止してしまう。

リレーの運用が難しくなるたびにその国を候補から外していたら、運用できると思える場所はごくわずかになってしまう。すでに Tor へのアクセスに苦労している人がいる地域を、真っ先に外したくない。

クリスマスの時間を割き、私とポート22の件を調べてくれた tor-relays のみんなに感謝している。<3

私はまだロシアで Kuma を運用したい。再起動する前にホストと確認したいことが二つある。Kuma は、ポート22のリレーを含め、ほかのリレーに接続できるだろうか。そして、同じ四つの日付に五つ目が加わった苦情が再び届いたら、ディスクを消去する前にその五つ目を調べることはできるだろうか。
