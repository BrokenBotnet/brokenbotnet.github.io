---
title: "ShinobiUtsusemi ve akçaağaçtaki ağustos böceği"
seo_title: "ShinobiUtsusemi, bir ağustos böceği kabuğu ve Tor aktarıcısı"
date: 2026-12-18T17:35:00+09:00
lastmod: 2026-12-19T09:49:23+09:00
description: "ShinobiUtsusemi'nin öyküsü: Genji'nin Hikâyesi'ndeki ince yazlık giysiden ShinobiKaede'nin aktarıcı kartındaki küçük altın renkli ağustos böceğine."
summary: "Bin yıl önce Utsusemi geride bir yazlık giysi bıraktı. Cuma sabahı adı bir Tor tanımlayıcısında göründü."
image: "images/posts/shinobi-platforms/cover.png"
image_alt: "Kırmızı akçaağaç yaprakları arasında parlayan bir soğan gösteren CRT üzerinde altın bir ağustos böceği ve boş kabuğu"
thumbnail: "images/posts/shinobi-platforms/cover.png"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "Shinobi", "operations"]
toc: true
draft: false
---

[ShinobiKaede'nin aktarıcı kartındaki](https://relays.brokenbotnet.com/#B05A4E4A) en küçük şey belki de en uzun açıklamayı hak ediyor. **ShinobiUtsusemi** yazısının yanındaki küçük altın renkli ağustos böceği.

Kaede (楓), akçaağaç demek. Yazın bir ağacın gövdesine dikkatle bakarsanız kabuğa hâlâ tutunan, sırtı yarılmış kuru, kahverengi bir kabuk görebilirsiniz. İçinden çıkan böcek üç ağaç ötede kıyamet koparıyor olabilir.

Japoncada o boş kabuğun adlarından biri [*utsusemi* (空蝉)](https://kotobank.jp/word/%E7%A9%BA%E8%9D%89-440813).

{{< post-figure src="images/posts/shinobi-platforms/cover.png" alt="Akçaağaç yapraklarıyla çevrili eski bir monitör üzerindeki altın ağustos böceği ve boş kabuğu" class="post-figure--wide" >}}
Kaede'ye bir akçaağaç. Utsusemi'ye bir kabuk.
{{< /post-figure >}}

## Yazlık giysi

On birinci yüzyılın başında Murasaki Shikibu, Japon imparatorluk sarayında [*Genji'nin Hikâyesi*](https://afe.easia.columbia.edu/special/japan_600ce_genji.htm) adlı eseri yazıyordu. Üçüncü bölümün adı *Utsusemi*.

Genji'nin gece bir kadının odasına girdiği bir sahne var. Kadın, geride ince bir yazlık giysi bırakarak sessizce uzaklaşır. Daha sonra Genji, giysiyi ağustos böceğinin üzerinden attığı kabuğa benzeten bir şiir yazar.

Bugün hâlâ onu geride bıraktığı o tek şeyle tanıyor olmamız hoşuma gidiyor.

Bir dakikanız varsa [Ebina Masao'nun bu bölümü konu alan ağaç baskısına](https://allenartcollection.oberlin.edu/objects/37750/the-shell-of-the-locust-utsusemi-from-the-tale-of-genji) göz atın. Daha önceki bir anı seçmiş: Utsusemi Go oynamakla meşgul, Genji ise oyunu gizlice izliyor.

## Bana ait küçük bir BSD

**ShinobiUtsusemi, Tor aktarıcıları için hafif ve güvenlik odaklı bir BSD dağıtımına getirdiğim kendi yorumum.** Kiraladığım en küçük VPS'lere göre tasarladım. Özel derlemeler, kendi kapalı kaynaklı yönetim araçlarım ve Tor'u doğrudan asıl kaynaktan derlemeye devam etme özgürlüğü istedim.

*Tor'u çalıştıran hesaba biri girerse ben fark edene kadar neyi değiştirebilir?*

Varsayılanları bu soru şekillendirdi. Tasarımımda Tor kendi veri dizinine yazabiliyor. Yapılandırması okunabiliyor ve Tor ikili dosyası çalıştırılabiliyor ama ikisini düzenlemek hesabın işi değil. Hesabın oturum açma kabuğu yok; sonraki açılışta hangi imajın kullanılacağına da karar veremiyor.

<figure class="post-figure">
  <div class="boot-sketch">
    <div class="boot-sketch__title">ShinobiUtsusemi <span>Açılış tasarımı</span></div>
    <div class="boot-sketch__slots">
      <div><b>A</b><strong>Son çalışan imaj</strong>Salt okunur BSD + Tor</div>
      <div><b>B</b><strong>İmzalı güncelleme</strong>Salt okunur BSD + Tor</div>
    </div>
    <div class="boot-sketch__check">
      <strong>Tor'u başlatmadan önce</strong>
      İmajın imzasını doğrula, ardından veri birimini ve aktarıcı kimliğini kontrol et.
      <span>Hata durumunda dur</span>
    </div>
    <div class="boot-sketch__account">
      <strong>Tor · özel hesap</strong>
      <div><b>Salt okunur</b>İkili dosya ve yapılandırma</div>
      <div><b>Okuma ve yazma</b>Aktarıcı anahtarları ve durum</div>
    </div>
  </div>
  <figcaption>Aktarıcı iki imajdan biriyle açılabilir. Anahtarlar ayrı bir birimde kalır; imajı değiştirdiğimde yerleri değişmez.</figcaption>
</figure>

İmajı aktarıcı dışında derleyip imzalardım; böylece derleyici ve imzalama anahtarı VPS'te bulunmazdı. A çalışırken ayrı bir güncelleyici B'yi yazardı. Önyükleyici bir kez B'yi denerdi. Yeni sistem başarılı açıldığını onaylamazsa sonraki açılışta A'ya dönülürdü.

İşin zor kısmı, makine kusursuzca açılırken veri biriminin ortada olmaması. Önce bunu denemek isterim. Tor dururken giriş yapıp bağlama işlemini düzeltmek istiyorum. Sabah üçte yanlış bir parmak izinin yanında pırıl pırıl yeşil bir “Running” görmek isteyeceğim son şey.

Bu düzenin sağlayabileceklerinin de sınırı var. Tor çalışırken kullandığı anahtarlara erişmek zorunda. Yeniden A ile açmak, kopyalanmış bir anahtarı gizli hâle getirmez.

## Cuma sabahı Kaede'de

Cuma günü Utsusemi adı Kaede'nin Tor tanımlayıcısında göründü. Akçaağaç, böceğe konacak bir yer verdi.

18 Aralık'ta [ShinobiKaede](https://metrics.1aeo.com/relay/B05A4E4AEB2E5AD92CF882D57162F9EDAAA51815/) hem IPv4 hem IPv6 erişilebilirlik kontrollerini geçti. Bir saniye sonra Tor başlangıç işlemini tamamladı. 05:15 UTC'de [sunucu tanımlayıcısında](https://spec.torproject.org/dir-spec/server-descriptor-format.html) beklediğim satır vardı.

`platform Tor 0.4.9.18 on ShinobiUtsusemi`

Aynı parmak izini [Onionoo](https://metrics.torproject.org/onionoo.html) üzerinden aradım. Sorgunun kısa hâli şöyle.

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

Böcek yok. Sonra saate dikkat ettim. Kaede tanımlayıcısını yayımladığında 04:00 UTC anlık görüntüsü bir saati aşkın süredir eskiydi. 06:00 UTC görüntüsünde şunu gördüm.

```json
{
  "relays_published": "2026-12-18 06:00:00",
  "platform": "Tor 0.4.9.18 on ShinobiUtsusemi"
}
```

Bir dahaki sefere parmak izindeki kırk haneden önce saatteki dört haneyi kontrol edeceğim xD

## Diğer dört simge {#the-other-four-icons}

Kaede takma adını ve parmak izini korudu. O parmak izinin ilk sekiz karakteri artık doğrudan kartına götürüyor. Böcekle birlikte dört simge daha eklendi.

[Busouge](https://relays.brokenbotnet.com/#CA7E23C4) ile [Houou](https://relays.brokenbotnet.com/#7E87EC2F) ilginç bir ikili. [QNX](https://qnx.software/en) ve [Redox](https://www.redox-os.org/) mikroçekirdek kullanıyor. Biri gerçek zamanlı sistemler dünyasından geliyor. Diğeri Rust ile yazılmış Unix benzeri bir işletim sistemi.

[Hasu](https://relays.brokenbotnet.com/#586AD06C) üzerindeki elmas ise gömülü cihazlar için gerçek zamanlı işletim sistemi olan [Apache NuttX](https://nuttx.apache.org/)'i temsil ediyor. [Washi](https://relays.brokenbotnet.com/#9F085BE2) üzerindeki kedi [Sortix](https://sortix.org/) için. Sortix'le ilgili en sevdiğim ayrıntı, kendi web sitesinin de Sortix üzerinde çalışması.

## Kaede'yi root olmadan başlatmak

[FreeBSD'de]({{< relref path="posts/linux-bsd-sunos.md" lang="tr" >}}#freebsd--check-as-the-right-user) bir keresinde Tor'un yapılandırma kontrolünü root olarak çalıştırdığımda veri diziniyle ilgili hata aldım. Dizin, olması gerektiği gibi `_tor` kullanıcısına aitti. Kontrolde yanlış hesabı kullanmıştım.

Kaede'de hem `tor --verify-config` hem de aktarıcının kendisi aynı yetkisiz hesapla çalışıyor. Ayrıca [no new privileges](https://www.kernel.org/doc/html/latest/userspace-api/no_new_privs.html) özelliğinin etkin olduğunu denetledim. Tor başka bir program başlatırsa setuid biti veya dosya yetkinliği ona ek yetkiler kazandıramıyor.

Cuma günkü yeniden başlatmadan önce ve sonra Tor ikili dosyasının, yapılandırmanın ve parmak izi dosyasının sağlama toplamlarını karşılaştırdım. Üçü de eşleşti. İki ORPort da 05:15:34 UTC'de kendi testlerini geçti.

## Böcek sonra nerede göründü? {#where-the-cicada-turned-up-next}

18 Aralık'ta [1AEO](https://metrics.1aeo.com/relays.brokenbotnet.com/) beş ismi de tespit etti. Aynı 17 herkese açık aktarıcı bu kez 15 farklı Tor platform adı bildiriyordu. Filo hâlâ on ana işletim sistemine sahipti.

{{< post-figure src="images/posts/shinobi-platforms/os-polyglots-top-three-2026-12-18.png" alt="1AEO OS Polyglots, 18 Aralık 2026. Shinobi Relays bildirdiği 15 platform adıyla ilk sırada." class="post-figure--terminal" >}}
1AEO'nun 18 Aralık 2026 tarihli *Polyglot Legend* tablosu. [Tam sıralamalar]({{< relref path="posts/linux-bsd-sunos.md" lang="tr" >}}#how-the-fleet-has-changed) bant genişliği verilerini de içeriyor.
{{< /post-figure >}}

{{< post-figure src="images/posts/shinobi-platforms/champion-rankings-2026-12-18.png" alt="18 Aralık 2026 tarihli sekiz 1AEO sıralaması; Diversity All-Rounder ve OS Polyglot birinciliği, Non-Linux Powerhouse üçüncülüğü de gösteriliyor." class="post-figure--terminal" >}}
[İşletmeci sayfasında](https://metrics.1aeo.com/relays.brokenbotnet.com/) Jurisdiction Globetrotter ve Frontier Builder kategorilerinde hâlâ ikinciydik. Non-Linux Powerhouse 13 Aralık'taki yedinci sıradan beş gün sonra üçüncülüğe yükseldi.
{{< /post-figure >}}
