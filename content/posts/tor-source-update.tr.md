---
title: "Tor Guard Relay'i nasıl güncel tutuyorum"
seo_title: "Tor Source Update · Tor Guard Relay için Tor sürüm kontrolü"
date: 2026-12-13T11:00:00+09:00
description: "Tor Source Update'in Tor 0.4.9.18'i nasıl bulduğu, kaynak arşivini doğruladığı ve bir çekme isteği açmadan önce yayımlanmış sekiz imajı kontrol ettiği."
summary: "Tor 0.4.9.18'i indirme sayfasında görmeden dağıtım sunucusunda buldum. Botum iki satırlık değişikliği incelemeye hazırlamıştı."
image: "images/posts/tor-source-update/cover.jpg"
image_alt: "Büyüteçle soğan biçimindeki bir mührü inceleyen kurmalı robot"
thumbnail: "images/posts/tor-source-update/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "Docker", "GitHub Actions", "automation", "self-hosting"]
toc: true
draft: false
---

Tor 0.4.9.18'i aradığımda indirme sayfasında hâlâ bir önceki sürüm görünüyordu. [Kaynak arşivi](https://dist.torproject.org/tor-0.4.9.18.tar.gz), [sağlama toplamı](https://dist.torproject.org/tor-0.4.9.18.tar.gz.sha256sum) ve [o sağlama toplamının imzası](https://dist.torproject.org/tor-0.4.9.18.tar.gz.sha256sum.asc) ise çoktan dağıtım sunucusundaydı.

Botum tam da oraya bakıyor. Ortaya [#218 numaralı çekme isteği](https://github.com/r3bo0tbx1/tor-guard-relay/pull/218) çıktı. [Değişikliğin tamamı](https://github.com/r3bo0tbx1/tor-guard-relay/commit/4c341f22c8e642acbcc18adb71d2274347919652), `build/tor/source.json` dosyasında iki satırdı. Sürüm 0.4.9.17'den 0.4.9.18'e çıktı, SHA-256 değişti. İmza anahtarının parmak izi aynı kaldı.

{{< post-figure src="images/posts/tor-source-update/cover.jpg" alt="Soğan biçimindeki balmumu mührü kontrol eden küçük kurmalı robot" class="post-figure--wide" >}}
Eskiden elle güncellediğim iki satır.
{{< /post-figure >}}

## Neden asıl kaynakta sürüm aramaya başladım?

[Tor Guard Relay v2.2.1]({{< relref path="posts/v2.2.1.md" lang="tr" >}}) çıkana kadar istediğim Tor paketinin Alpine'a gelmesini beklemek zorundaydım. Artık her Alpine tabanı için Tor'u doğrudan asıl kaynak kodundan derliyorum. Bu da yeni bir iş çıkardı. Tor'un her sürümünde yayımlandığını fark etmem, kimin imzaladığını kontrol etmem ve bütün derlemelerin okuduğu dosyayı güncellemem gerekiyordu.

Çekme isteğinde göreceğiniz GitHub App, [**Tor Source Update**](https://github.com/apps/tor-source-update). Asıl kontroller depoda duruyor. Uygulamayı kurmadan da okuyabilirsiniz.

{{< post-figure src="images/posts/tor-source-update/github-app.png" alt="GitHub'daki Tor Source Update; imzalı sürüm denetimleri, eski sürüme dönüş koruması ve tek taslak çekme isteği özellikleri" class="post-figure--terminal" >}}
Taslağı uygulama açıyor ve güncelliyor. Onay hâlâ benden geliyor.
{{< /post-figure >}}

## Tor hangi dosyayı imzaladı?

[Zamanlanmış iş akışı](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/.github/workflows/security.yml) altı saatte bir, saatin 23. dakikasında çalışıyor. Elle de tetikleyebilirim. Düzenli kontrolde [dist.torproject.org](https://dist.torproject.org/) üzerindeki dört parçalı en yüksek kararlı sürüm aranıyor. Ön sürümler atlanıyor ve çoğu zaman yapılacak bir şey çıkmıyor.

Dikkat edilmesi gereken yer dosya adının sonu. Bu sürümde imza `.tar.gz.sha256sum.asc` ile bitiyor. Sağlama toplamı dosyasını kapsıyor; arşivin kendisinin ayrıca kontrol edilmesi gerek.

1. [Doğrulayıcı](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/build/tor/source.py) depoda sakladığım açık sürüm anahtarlarını geçici bir GnuPG anahtar zincirine aktarıyor. Otomatik anahtar getirme kapalı.
2. İmzayı doğruluyor, tam imza parmak izini izin verilen imzalayanlarla karşılaştırıyor. Yeni bir anahtar çıkarsa [Tor'un doğrulama talimatlarına](https://support.torproject.org/little-t-tor/getting-started/verifying/) göre incelemem gerekiyor.
3. Kimliği doğrulanan sağlama toplamı dosyasında arşivin tam adına ait kaydı buluyor. Ardından indirilen arşivin özetini hesaplayıp iki değeri karşılaştırıyor.

Derleyici, kaynağı açmadan önce incelenip sabitlenen değerlere karşı bu doğrulamayı yeniden yapıyor. Salı günü yaptığım başarılı bir kontrol, cuma günü yeni bir derleyicinin ne indirdiğini göstermez.

## Tek güncelleme için neden sekiz imaja bakıyorum?

Diyelim ki depoda 0.4.9.17 yazıyor ve bot 0.4.9.18'i buldu. Kullanıcıların zaten indirdiği imajlardan birinde 0.4.9.19 varsa bu değişikliği birleştirmek onları eski sürüme döndürebilir.

[Güncelleme betiği](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/scripts/release/update-tor-source.py) Docker Hub ve GitHub Container Registry'yi kontrol ediyor. İkisinde de AMD64 ve ARM64 için stable ve edge imajları var. Toplam sekiz kontrol.

Her imajı kendi digest değerine çözümlüyor ve içindeki Tor sürümünü denetliyor. Sekizinin tamamını doğrulayamıyorsa ya da herhangi birinde daha yeni Tor bulursa teklif orada duruyor. İki kanal da aynı sabitlenmiş Tor kaynağını kullanıyor. *Edge* sözcüğü Alpine tabanını ifade ediyor.

## Verdiğim 👍 ne yapıyor?

Bot, `build/tor-source-update` dalında tek bir taslak bırakıyor. Asıl projenin değişiklik günlüğünü ve aktarıcı işletmecilerine yönelik varsa duyuruları okuyorum. Değişikliği uygun bulursam botun o revizyona ait onay yorumuna 👍 bırakıyorum.

Çekme isteğinin açıklamasına verilen başparmak işe yaramaz. Başkasının tepkisi de işe yaramaz. Bot taslağı daha yeni bir sürümle güncellerse o revizyonu tekrar incelemem gerekiyor.

Sonraki zamanlanmış veya elle başlatılmış çalışmada [birleştirme kodu](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/scripts/release/propose-tor-update.py) onayı, zorunlu kontrolleri ve birleştirmek üzere olduğu tam commit'i karşılaştırıyor. Bunlar uyuştuğunda taslağı hazır olarak işaretleyip squash merge yapıyor.

## Çalışan aktarıcıya ne oluyor?

Çekme isteğini birleştirdiğimde çalışan konteynerde hiçbir şey değişmiyor. [Sürüm iş akışı](https://github.com/r3bo0tbx1/tor-guard-relay/blob/cd31e1776421964ac19933cd160d4f8e15829915/.github/workflows/release.yml) imajları yayımlamadan önce derliyor ve test ediyor. Projenin Git sürüm etiketini oynatmadan Tor güncellemesi yayımlayabiliyorum.

Hâlâ güncel imajı çekip mevcut veri birimini kullanarak konteyneri yeniden oluşturmam gerekiyor. Konteynerin adı `onion-relay` ise sonrasında şu ikisini kontrol ediyorum.

```sh
docker exec onion-relay tor --version
docker exec onion-relay cat /usr/share/tor/source.json
```

İlki kurulu Tor sürümünü gösteriyor. İkincisi derlemede kullanılan kaynak sürümünü, sağlama toplamını ve imzalayanı.

Bot 0.4.9.18'i benim için buldu. Yine de hafta sonumu onu BSD'de derlemekle geçirdim. Henüz [diğer aktarıcılarıma]({{< relref path="posts/haiku-hurd-serenity.md" lang="tr" >}}) bakmayı öğretmedim.
