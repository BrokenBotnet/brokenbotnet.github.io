---
title: "ShinobiUtsusemi と楓の木にとまった蝉"
seo_title: "ShinobiUtsusemi、蝉の抜け殻と Tor リレー"
date: 2026-12-18T17:35:00+09:00
lastmod: 2026-12-19T09:49:23+09:00
description: "『源氏物語』に登場する夏の薄衣から、ShinobiKaede のリレーカードに描かれた小さな金色の蝉まで。ShinobiUtsusemi という名前に込めた話。"
summary: "千年前、空蝉は夏の薄衣を残して去った。金曜日の朝、その名が Tor のディスクリプタに現れた。"
image: "images/posts/shinobi-platforms/cover.png"
image_alt: "タマネギが光る CRT モニターの上に、金色の蝉とその抜け殻。周囲には赤い楓の葉。"
thumbnail: "images/posts/shinobi-platforms/cover.png"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "Shinobi", "operations"]
toc: true
draft: false
---

[ShinobiKaede のリレーカード](https://relays.brokenbotnet.com/#B05A4E4A) で、一番小さなものに一番長い説明が要りそうだ。**ShinobiUtsusemi** の隣にいる、金色の小さな蝉である。

Kaede（楓）はカエデのこと。夏の木の幹をよく見ると、背中が裂けた茶色い抜け殻が、まだ樹皮にしがみついていることがある。そこから抜け出した蝉は、三本先の木で賑やかに鳴いているかもしれない。

その抜け殻を指す日本語のひとつが [「空蝉（うつせみ）」](https://kotobank.jp/word/%E7%A9%BA%E8%9D%89-440813) だ。

{{< post-figure src="images/posts/shinobi-platforms/cover.png" alt="楓の葉に囲まれた古いモニターの上の金色の蝉と抜け殻" class="post-figure--wide" >}}
Kaede に楓を。Utsusemi に抜け殻を。
{{< /post-figure >}}

## 夏の薄衣

11世紀初頭、紫式部は日本の宮廷で [『源氏物語』](https://afe.easia.columbia.edu/special/japan_600ce_genji.htm) を書いていた。その第三帖の名は「空蝉」。

夜、光源氏がある女性の部屋に入る場面がある。彼女は薄い夏の衣を残してそっと逃れる。のちに源氏は、その衣を蝉の抜け殻に見立てた歌を詠む。

彼女が残していったただひとつのものによって、今も彼女が知られている。そのことが、私は好きだ。

時間があれば、[海老名正夫がこの帖を描いた木版画](https://allenartcollection.oberlin.edu/objects/37750/the-shell-of-the-locust-utsusemi-from-the-tale-of-genji) も見てほしい。描かれているのは少し前の場面で、空蝉が碁に夢中になり、源氏がその様子をのぞき見ている。

## 自分だけの小さな BSD

**ShinobiUtsusemi は、私なりに考えた Tor リレー向けの軽量でセキュリティ重視の BSD ディストリビューションだ。** 借りている中でも小さな VPS に合わせて設計した。非公開ビルド、自作のクローズドソースの管理ツール、そして今までどおり上流から直接 Tor をコンパイルできる自由が欲しかった。

*Tor を実行するアカウントに誰かが侵入したら、私が気づくまでに何を変更できるだろうか。*

その問いがデフォルト設定の基になった。この設計では、Tor は自分のデータディレクトリに書き込める。設定ファイルを読んで Tor バイナリを実行することもできるが、どちらも編集する必要はない。アカウントにログインシェルはなく、次に起動するイメージを選ぶ権限もない。

<figure class="post-figure">
  <div class="boot-sketch">
    <div class="boot-sketch__title">ShinobiUtsusemi <span>起動設計</span></div>
    <div class="boot-sketch__slots">
      <div><b>A</b><strong>最後に正常動作したイメージ</strong>読み取り専用 BSD + Tor</div>
      <div><b>B</b><strong>署名済みの更新</strong>読み取り専用 BSD + Tor</div>
    </div>
    <div class="boot-sketch__check">
      <strong>Tor の起動前</strong>
      イメージの署名を検証し、データボリュームとリレーのアイデンティティを確認する。
      <span>失敗時は停止</span>
    </div>
    <div class="boot-sketch__account">
      <strong>Tor · 専用アカウント</strong>
      <div><b>読み取り専用</b>バイナリと設定ファイル</div>
      <div><b>読み書き可能</b>リレーの鍵と状態</div>
    </div>
  </div>
  <figcaption>どちらのイメージからでもリレーを起動できる。鍵は別のボリュームに置き、イメージを切り替えてもそのまま残す。</figcaption>
</figure>

イメージのビルドと署名はリレーとは別の環境で行う。そうすれば VPS にコンパイラも署名鍵も置かなくて済む。A を動かしている間に別のアップデータで B に書き込む。ブートローダーは B を一度試す。新しいシステムから起動成功の確認がなければ、次は A に戻る。

厄介なのは、OS が問題なく起動したのにデータボリュームが見つからない場合だ。最初にテストしたいのもそこだ。Tor は止めたままログインしてマウントを直せるようにしたい。午前3時に、別のフィンガープリントの隣に鮮やかな緑の「Running」が表示されているなんてごめんだ。

この構成で得られるものには限界がある。Tor は運用中の鍵にアクセスする必要があるからだ。コピーされた秘密鍵は A に戻して起動したところで、元のように秘密にはならない。

## 金曜日の朝の Kaede

金曜日、Kaede の Tor ディスクリプタに Utsusemi の名が現れた。楓の木が、蝉に居場所をくれた。

12月18日、[ShinobiKaede](https://metrics.1aeo.com/relay/B05A4E4AEB2E5AD92CF882D57162F9EDAAA51815/) は IPv4 と IPv6 両方の到達性チェックに合格した。その1秒後に Tor のブートストラップが完了し、05:15（UTC）の [サーバーディスクリプタ](https://spec.torproject.org/dir-spec/server-descriptor-format.html) に待ち望んでいた1行が載った。

`platform Tor 0.4.9.18 on ShinobiUtsusemi`

同じフィンガープリントを [Onionoo](https://metrics.torproject.org/onionoo.html) で検索した。検索結果を簡潔に示すと次のとおり。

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

蝉がいない。それから時刻に気づいた。04:00（UTC）のスナップショットは、Kaede がディスクリプタを公開した時点ですでに1時間以上前のものだった。06:00（UTC）のスナップショットではこうなっていた。

```json
{
  "relays_published": "2026-12-18 06:00:00",
  "platform": "Tor 0.4.9.18 on ShinobiUtsusemi"
}
```

今度から、フィンガープリントの40桁より先に時計の4桁を確認しよう xD

## 残り4つのアイコン {#the-other-four-icons}

Kaede のニックネームもフィンガープリントも変わっていない。今ではそのフィンガープリントの先頭8文字で、直接カードを開けるようになっている。蝉と一緒に、他にも4つのシンボルが仲間入りした。

[Busouge](https://relays.brokenbotnet.com/#CA7E23C4) と [Houou](https://relays.brokenbotnet.com/#7E87EC2F) は面白い組み合わせだ。[QNX](https://qnx.software/en) と [Redox](https://www.redox-os.org/) はともにマイクロカーネルを採用している。前者はリアルタイムシステムの世界から生まれ、後者は Rust で書かれた Unix 系の OS だ。

[Hasu](https://relays.brokenbotnet.com/#586AD06C) のひし形は、組み込み機器向けのリアルタイム OS [Apache NuttX](https://nuttx.apache.org/) を表している。[Washi](https://relays.brokenbotnet.com/#9F085BE2) の猫は [Sortix](https://sortix.org/) のシンボルだ。Sortix で私が一番好きなのは、プロジェクトのウェブサイト自体が Sortix の上で動いていることだ。

## root を使わず Kaede を起動する

以前、[FreeBSD]({{< relref path="posts/linux-bsd-sunos.md" lang="en" >}}#freebsd--check-as-the-right-user) で root として Tor の設定確認を実行し、データディレクトリについて警告されたことがある。そのディレクトリは本来あるべきとおり `_tor` の所有だった。確認に使ったアカウントを間違えたのだ。

Kaede では `tor --verify-config` もリレー本体も同じ非特権アカウントで実行する。[no new privileges](https://www.kernel.org/doc/html/latest/userspace-api/no_new_privs.html) が有効であることも確認した。Tor が別のプログラムを起動しても、setuid ビットやファイルケーパビリティで新たな権限を得ることはできない。

金曜日の再起動の前後で Tor のバイナリ、設定ファイル、フィンガープリントファイルのチェックサムを比較した。3つとも一致し、05:15:34（UTC）には両方の ORPort が自己テストに合格した。

## 次に蝉が現れた場所 {#where-the-cicada-turned-up-next}

12月18日、[1AEO](https://metrics.1aeo.com/relays.brokenbotnet.com/) に5つの名前がすべて反映された。公開リレーの台数は17のままで、Tor が報告するプラットフォーム名は15種類になった。フリートのホスト OS は依然として10種類だ。

{{< post-figure src="images/posts/shinobi-platforms/os-polyglots-top-three-2026-12-18.png" alt="2026年12月18日の 1AEO OS Polyglots。Shinobi Relays が報告プラットフォーム名15種類で1位に入っている。" class="post-figure--terminal" >}}
2026年12月18日、1AEO の *Polyglot Legend* ランキング。[全ランキング]({{< relref path="posts/linux-bsd-sunos.md" lang="en" >}}#how-the-fleet-has-changed) には帯域幅の数値も載っている。
{{< /post-figure >}}

{{< post-figure src="images/posts/shinobi-platforms/champion-rankings-2026-12-18.png" alt="2026年12月18日の 1AEO の8部門。Diversity All-Rounder と OS Polyglot では1位、Non-Linux Powerhouse では3位。" class="post-figure--terminal" >}}
[運用者ページ](https://metrics.1aeo.com/relays.brokenbotnet.com/) では Jurisdiction Globetrotter と Frontier Builder の部門が引き続き2位。Non-Linux Powerhouse は12月13日の7位から5日後に3位まで上がった。
{{< /post-figure >}}
