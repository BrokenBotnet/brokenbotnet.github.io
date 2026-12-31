---
title: "Tor Guard Relay を最新に保つために"
seo_title: "Tor Source Update · Tor Guard Relay の新リリース確認"
date: 2026-12-13T11:00:00+09:00
description: "Tor Source Update が Tor 0.4.9.18 を見つけ、ソースアーカイブの署名と8つの公開イメージを確認してからプルリクエストを開くまで。"
summary: "ダウンロードページで見かけるより先に、配布サーバーに Tor 0.4.9.18 が並んでいた。私のボットは、レビュー用のわずか2行の変更を用意してくれた。"
image: "images/posts/tor-source-update/cover.jpg"
image_alt: "虫眼鏡でタマネギの封印を確かめるゼンマイ仕掛けのロボット"
thumbnail: "images/posts/tor-source-update/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "Docker", "GitHub Actions", "automation", "self-hosting"]
toc: true
draft: false
---

Tor 0.4.9.18 を探していたとき、ダウンロードページにはまだひとつ前のリリースが載っていた。だが配布サーバーには、[ソースアーカイブ](https://dist.torproject.org/tor-0.4.9.18.tar.gz) と [チェックサム](https://dist.torproject.org/tor-0.4.9.18.tar.gz.sha256sum)、そして [そのチェックサムの署名](https://dist.torproject.org/tor-0.4.9.18.tar.gz.sha256sum.asc) がすでにそろっていた。

ボットが確認するのはそこだ。こうしてできたのが [プルリクエスト #218](https://github.com/r3bo0tbx1/tor-guard-relay/pull/218)。[変更全体](https://github.com/r3bo0tbx1/tor-guard-relay/commit/4c341f22c8e642acbcc18adb71d2274347919652) は `build/tor/source.json` の2行だけだった。バージョンが 0.4.9.17 から 0.4.9.18 に、SHA-256 が新しい値に変わった。署名鍵のフィンガープリントはそのままだ。

{{< post-figure src="images/posts/tor-source-update/cover.jpg" alt="タマネギ形の蝋の封印を確かめる、小さなゼンマイ仕掛けのロボット" class="post-figure--wide" >}}
以前は、手で更新していたこの2行。
{{< /post-figure >}}

## 上流のリリースを確認するようになった理由

[Tor Guard Relay v2.2.1]({{< relref path="posts/v2.2.1.md" lang="en" >}}) までは、必要な Tor パッケージが Alpine に届くのを待たなければならなかった。今では各 Alpine ベースイメージに対し、上流のソースから Tor をビルドしている。そこで新しい仕事がひとつ増えた。Tor がリリースされるたびに気づいて、署名者を確かめ、すべてのビルドが参照するファイルを更新することだ。

プルリクエストに現れる GitHub App が [**Tor Source Update**](https://github.com/apps/tor-source-update) だ。実際の確認処理はリポジトリにある。アプリをインストールせずとも、コードを読むことができる。

{{< post-figure src="images/posts/tor-source-update/github-app.png" alt="署名付きリリースの確認、ダウングレード防止、ドラフトプルリクエストをひとつに保つ機能が記された GitHub 上の Tor Source Update" class="post-figure--terminal" >}}
ドラフトを開き、更新するのはアプリ。承認は今も私が行う。
{{< /post-figure >}}

## Tor が署名したのはどのファイルか

[定期ワークフロー](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/.github/workflows/security.yml) は6時間ごと、23分に実行される。手動でも起動できる。定期確認では [dist.torproject.org](https://dist.torproject.org/) から4つの数字で構成される安定版バージョンのうち、最も新しいものを探す。プレリリースは対象外で、たいていは何もすることがない。

着目したいのはファイル名の末尾だ。このリリースでは署名ファイルが `.tar.gz.sha256sum.asc` で終わっている。署名の対象はチェックサムファイルであって、アーカイブ本体の確認はまだ別に必要だ。

1. [検証プログラム](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/build/tor/source.py) は、リポジトリに保管しているリリース用公開鍵を一時的な GnuPG 鍵束に取り込む。鍵の自動取得は無効にしている。
2. 署名を検証し、署名鍵の完全なフィンガープリントが承認済みの署名者と一致するかを確認する。新しい鍵が現れたら、私は [Tor の検証手順](https://support.torproject.org/little-t-tor/getting-started/verifying/) に照らし、改めて確認しなくてはならない。
3. 認証済みのチェックサムファイルからアーカイブ名が完全に一致する項目を探す。それからダウンロードしたアーカイブをハッシュ化し、両者の値を比較する。

ビルド側でもソースの展開前に、レビュー済みの固定情報を使ってもう一度検証する。火曜日に確認できたからといって、金曜日の新たなビルドが何をダウンロードしたかまでは分からない。

## ひとつの更新で、なぜ8つのイメージを確認するのか

仮にリポジトリが 0.4.9.17 を指していて、ボットが 0.4.9.18 を見つけたとする。だが、すでにユーザーが取得しているイメージのどれかに 0.4.9.19 が入っていたら、その変更をマージすることでダウングレードを招きかねない。

[更新スクリプト](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/scripts/release/update-tor-source.py) は Docker Hub と GitHub Container Registry を確認する。どちらにも AMD64 と ARM64 向けの stable、edge イメージがあるので、合計8つだ。

それぞれのイメージのダイジェストを解決し、中に入っている Tor のバージョンを確認する。8つすべてを確認できなかった場合や、ひとつでもさらに新しい Tor が見つかった場合は、そこで提案を止める。両チャンネルが参照する Tor のソース固定情報は同じで、*edge* という名前は Alpine のベースに由来する。

## 私の 👍 がすること

ボットは `build/tor-source-update` にドラフトをひとつだけ開いておく。私は上流の変更履歴とリレー運用者向けの案内に目を通す。問題がないと思ったら、そのリビジョンを承認するためのボットのコメントに 👍 を付ける。

PR の説明欄に付けても動かない。他の誰かがリアクションしても同じだ。ボットがもっと新しいリリースでドラフトを更新した場合、私はそのリビジョンを改めてレビューしなければならない。

次回の定期実行または手動実行で、[マージ処理](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/scripts/release/propose-tor-update.py) が承認、必須チェック、マージ対象の正確なコミットを照合する。それらがすべて一致した時点でドラフトをレビュー可能な状態に変更し、squash マージする。

## 稼働中のリレーに何が起きるのか

PR をマージしただけでは、稼働中のコンテナに何も起きない。[リリースワークフロー](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/.github/workflows/release.yml) がイメージをビルドし、テストを済ませてから公開する。プロジェクトの Git リリースタグを動かさずに Tor だけを更新することもできる。

その後は私が更新されたイメージを取得し、既存のデータボリュームを使ってコンテナを作り直す必要がある。コンテナ名が `onion-relay` なら、作り直した後に確認するのは次の2つだ。

```sh
docker exec onion-relay tor --version
docker exec onion-relay cat /usr/share/tor/source.json
```

ひとつ目でインストール済みの Tor のバージョンが分かる。ふたつ目ではビルドが使用したソースのバージョン、チェックサム、署名者を確認できる。

ボットは私に代わって 0.4.9.18 を見つけてくれた。それでも週末は BSD でそのビルドに時間を費やした。[残りのリレー]({{< relref path="posts/haiku-hurd-serenity.md" lang="en" >}}) の面倒の見方までは、まだ教えていない。
