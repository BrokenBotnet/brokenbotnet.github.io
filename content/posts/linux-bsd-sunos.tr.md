---
title: "Linux, BSD ve SunOS üzerinde Tor aktarıcıları işletmek"
seo_title: "Linux, BSD ve SunOS genelinde Tor aktarıcıları işletmek"
date: 2026-04-07
lastmod: 2026-12-18T22:13:00+09:00
description: "Debian, Alpine, FreeBSD, OpenBSD, NetBSD, DragonFlyBSD, MidnightBSD ve OmniOS üzerinde Tor'u nasıl derlediğim, yeniden başlattığım ve kurtardığım."
summary: "NetBSD chroot'u, MidnightBSD'de iki yönlendirme tablosu ve root olduğum için başarısız olan FreeBSD izin kontrolü."
image: "images/posts/linux-bsd-sunos/cover.jpg"
image_alt: "Penguen, BSD şeytanı ve yükselen güneş gösteren üç monitörün üzerinde uyuyan siyah kedi"
thumbnail: "images/posts/linux-bsd-sunos/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "linux", "BSD", "MidnightBSD", "SunOS", "operations", "self-hosting"]
toc: true
draft: false
---

FreeBSD'de root olarak yapılandırma kontrolü çalıştırdım ve Tor veri dizinine erişemediğinden yakındı. Dizin tam istediğim gibi `_tor` kullanıcısına aitti. Kontrolde hizmet hesabını göz ardı etmiştim.

NetBSD'de üç başlatma ayarı iki farklı sonuç veriyordu. Son ayar 0.4.9.17'yi gösteriyordu. Bunca zamandır keyifle çalışan süreç ise iki yama sürümü gerideydi.

Artık not aldığım şeyler bunlar. Yeni Tor sürümü çıkınca hangi ikili dosyanın çalıştığını, yeniden başlatmanın ardından hangisinin açılacağını ve o aktarıcının anahtarlarını nerede tuttuğunu bilmem gerekiyor.

{{< post-figure src="images/posts/linux-bsd-sunos/cover.jpg" alt="Penguen, BSD şeytanı ve yükselen güneş gösteren üç monitörün üzerinde uyuyan siyah kedi" class="post-figure--wide" >}}
Kedi MidnightBSD'ye ait.
{{< /post-figure >}}

## Önce nereye bakıyorum?

[Shinobi Relays](https://relays.brokenbotnet.com/) üzerinde kullandığım düzenler bunlar. Kaynaktan derleme, paket veya yerel başlatma betiği aynı dosyaları farklı yerlere koyabilir. Yeniden derlemeden önce çalışan hizmeti ve etkin veri dizinini kontrol ediyorum.

| Platform | Hizmet | Tor kullanıcısı | torrc | Veri / anahtarlar |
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

## Linux · Süreç kimin?

Debian aktarıcılarım `systemd` altında `debian-tor` olarak çalışıyor. Alpine'da [Tor Guard Relay]({{< relref path="posts/tor-relays-project.md" lang="tr" >}}) Docker içinde `tor` olarak çalışıyor. Tabloda yollar aynı görünüyor. Alpine'da bu yollar konteynerin içinde.

Konteyneri değiştirdiğimde `/var/lib/tor` yolunda hangi birimin bağlı olduğunu kontrol ediyorum. Boş veri dizini olan gayet sağlıklı yeni bir konteyner, keyifle yeni bir kimlik oluşturabilir. Yanlış birimi bağladığınızı öğrenmenin korkunç bir yolu.

Debian'da birimin başlatma komutunu ve çalışan PID'nin arkasındaki yürütülebilir dosyayı kontrol ediyorum. Mevcut aktarıcı trafik taşımaya devam ederken yenisini derliyorum. Yeniden başlatma, yeni ikili dosya yapılandırma kontrolünden geçene kadar bekleyebilir.

## FreeBSD · Doğru kullanıcıyla kontrol edin {#freebsd--check-as-the-right-user}

[ShinobiKaimon](https://metrics.1aeo.com/relay/0EEE0B1EED5E35E1E3F2575CD0AFF160925FA63F/) üzerinde paket yöneticisi Tor'un 0.4.9.11'e kilitlendiğini bildirdi. Ben ise 0.4.9.18'i kaynaktan derlemenin ortasındaydım. rc.d hizmetindeki yürütülebilir dosyayı inceleyince her iki ifade de anlam kazandı.

Yazının başındaki izin hatası da ardından geldi. Sahipliği değiştirmek çalışan bir düzeni bozardı. Yararlı karşılaştırma elle verdiğim argümanlarla, hizmetin `_tor` kullanıcısını seçerken kullandığı argümanlar arasındaydı.

## OpenBSD · Hesap nerede değişiyor?

OpenBSD derlemem `/usr/local/bin` altında bulunuyor ve `/etc/tor/torrc` dosyasını okuyor. Burada yapılandırmanın kendisi `User _tor` içeriyor. Kontrolü `doas` ile çalıştırıp Tor'un başlangıçta yaptığı kullanıcı ve grup değişikliklerinin aynısını yapmasına izin veriyorum. Kontrole zaten yetkisiz kullanıcı olarak başlamak, o geçiş sırasında başarısız olabiliyor.

Hizmeti `rcctl` ile yönetiyorum. Bu makinedeki PID dosyası `/var/tor` altında.

## NetBSD · Aslında ne geri dönecek?

[ShinobiHishoken](https://metrics.1aeo.com/relay/5F926760730D0229C2F2D16D0DE0E8A3C2682ED1/) için rc.d betiği üstlerde bir komut belirliyor, yerel yapılandırmayı okuyor ve daha aşağılarda başka bir komut seçiyordu. Hizmet durumu kontrolü bile çalışan süreçle çelişiyordu. Gerçekte çalışan komutla başlatma betiğini karşılaştırmak için yükseltmeyi orada durdurdum.

Kurtarma açısından daha önemli ayrıntı `/var/chroot/tor/keys` idi. Tek başına `/var/db/tor` yedeği, Hishoken'in parmak izini korumak için ihtiyaç duyduğum anahtarları kaçıracaktı.

## DragonFlyBSD · Yeniden başlatma sonrası IPv6'yı geri getirmek

Derleme bağımlılıkları için Ravenports kullanıp Tor'u kaynaktan derliyorum. Dizin düzeninin büyük bölümü FreeBSD'den tanıdık geliyor. Farklar açılışta IPv6 tünelini geri getirmeye çalıştığımda ortaya çıktı.

Bu ana makinede rota komutu `-inet6` kullanıyor. Tünel kurulumunu kendine ait bir başlatma betiğinde tutuyorum, yeniden başlatmadan sonra rotayı tekrar kontrol ediyorum. Elle açtığım bir arayüz, VPS bir dahaki sefer açıldığında ne olacağı hakkında çok az şey söylüyor.

## MidnightBSD · Kuma için iki yönlendirme tablosu {#midnightbsd--two-routing-tables-for-kuma}

[ShinobiKuma](https://metrics.1aeo.com/relay/576E77EE584906041FF504592E5C51EE471707A2/) eskiden Debian çalıştırıyordu. MidnightBSD'de Tor'un Hurricane Electric tünelini kullanmasını, ana makinenin ise sağlayıcının rotalarını korumasını istedim. Bu sistemde FIB adı verilen yönlendirme tablolarını birbirinden ayırdım.

| Yönlendirme tablosu | Kullanım amacı |
| --- | --- |
| FIB 0 | Ana makinenin normal IPv4 ve IPv6 varsayılan rotaları |
| FIB 1 | IPv6 tünelini de içeren, Tor için seçilmiş yönlendirme tablosu |

Yükseltmenin ardından **çalışan Tor sürecinin** FIB değerini kontrol ediyorum. Oturum açma kabuğundan bir yere ping atmak, ana makinenin varsayılan rotasını test ederdi.

0.4.9.18 için `mport` üzerinde paket güncellemesi yoktu. Statik OpenSSL istediğimden, kaynak derlemesinde hâlâ açıkça OpenSSL önekini belirtmem gerekiyordu. Derleme başarıyla bitince yeniden başlatmanın ardından ilk birkaç durum kontrolü yeni süreci doğrulayamadı. Sonra `tor` altında, her adreste bir dinleyicisiyle göründü. Yeni süreci ve rotalarını kontrol edene kadar önceki hizmet dosyasını sakladım.

## OmniOS · SMF hizmetini takip edin

[ShinobiShishi](https://metrics.1aeo.com/relay/A24D263E817AA29F4E1F210AC519EF590DB443CD/) üzerinde iki komutla başlıyorum:

```sh
svcs -p svc:/network/tor:default
svcprop -p start/exec svc:/network/tor:default
```

İlki hizmet durumunu ve PID'yi veriyor. İkincisi Service Management Facility'nin neyi başlatmak üzere yapılandırıldığını söylüyor. O yola karşı `tor --version` çalıştırmak diskte ne olduğunu gösteriyor. Dosyayı henüz değiştirdiysem yine de sürecin ne zaman başladığına ve başlangıçta neleri günlüğe yazdığına bakmam gerekiyor.

Bu derleme için `gtar`, `gmake` ve kütüphane arama yollarıyla ilgili notlar da tutuyorum. Her illumos kabuğunun başına oturduğumda bunları yeniden keşfetmemi önlüyor.

## Tor'un dışında neleri kontrol ediyorum?

Yönetimi, Tor'u çalıştıran hesaptan ayrı tutuyorum. Alpine makinelerde SSH ve güvenlik duvarını ana makine yönetiyor. Konteynerin yalnızca kendi çalışma zamanı dosyalarına, günlüklerine ve verilerine yazma erişimi gerekiyor. Docker port eşlemelerindeki bir değişiklik, ana makineyi yeniden dışarıdan kontrol etmek için bir neden.

Paket filtreleme için FreeBSD, DragonFlyBSD ve OpenBSD'de PF; NetBSD'de NPF; OmniOS'ta IPFilter kullanıyorum. IPv6 tarafına ayrı bakıyorum. Çalışan bir IPv4 kuralı, IPv6 üzerinden hangi hizmetlere erişilebildiği konusunda hiçbir şey söylemiyor.

## Yedeklerin yanında neleri saklıyorum?

Eski parmak izini, hizmet tanımını, kimlik ve aile anahtarlarının yerini ve önceki yürütülebilir dosyayı geri koymanın yolunu kaydediyorum. Yedekler şifrelenmiş ve aktarıcı dışında saklanıyor. Mümkün olduğunda imzalı kaynak sağlama toplamını ve derlemeyi bakım saatinden önce doğruluyorum. Kimliği başka bir kuruluma taşımadan önce eski süreci durduruyorum.

Daha sonra başlangıç sürecini kontrol ediyor, yayımlanan her adres üzerinden Tor bağlantısı kuruyor ve parmak izini karşılaştırıyorum. Yeni tanımlayıcıyı dizinlerde arıyor, yeniden başlatmadan sonra da tekrar kontrol ediyorum. [Kaynak güncelleme botu]({{< relref path="posts/tor-source-update.md" lang="tr" >}}), konteyner projesinin sabitlenmiş kaynağını yönetiyor. Yerel yükseltmeleri hâlâ ayrı yapıyorum.

## Filo nasıl değişti? {#how-the-fleet-has-changed}

Temmuz 2026'dan kalma şu iki ekran görüntüsünü sakladım çünkü o zamanlar altı işletim sistemi bile çok geliyordu. Her yeniden derlemede Tor Project'in aşina olduğum sistemleri seçme tavsiyesinin değerini daha fazla anlıyorum.[^tor-platform-diversity]

<div class="post-figure-pair">
{{< post-figure src="images/posts/linux-bsd-sunos/aroi-champion-rankings.png" alt="relays.brokenbotnet.com için Diversity All-Rounder ve OS Polyglot birinciliklerini de içeren sekiz AROI Champion Rankings derecesi" >}}
relays.brokenbotnet.com'un genel çeşitlilik ve işletim sistemi çeşitliliği birincilikleri dâhil sekiz AROI Champion derecesi.
{{< /post-figure >}}
{{< post-figure src="images/posts/linux-bsd-sunos/aroi-os-polyglot-ranking.png" alt="relays.brokenbotnet.com'u altı farklı işletim sistemiyle birinci gösteren AROI OS Polyglots tablosu" >}}
Bu anlık görüntüde OS Polyglots sıralaması relays.brokenbotnet.com'u platform çeşitliliğinde birinci gösteriyor.
{{< /post-figure >}}
</div>

13 Aralık'a gelindiğinde [1AEO işletmeci sayfası](https://web.archive.org/web/20261213062956/https://metrics.1aeo.com/relays.brokenbotnet.com/) on işletim sistemi sayıyordu. [Haiku, GNU/Hurd ve SerenityOS'ta Tor'u nasıl çalıştırdığımı]({{< relref path="posts/haiku-hurd-serenity.md" lang="tr" >}}), konuk sisteme erişimim kesilmişken Tor'un testi tamamladığı zamanı da dâhil ederek yazdım.

18 Aralık 2026'da [1AEO tabloları](https://metrics.1aeo.com/misc/aroi-leaderboards#platform_breadth) 15 Tor platform adı sayıyordu. Fark, [aktarıcı kartlarındaki beş addan]({{< relref path="posts/shinobi-utsusemi.md" lang="tr" >}}#the-other-four-icons) geliyor. Yükseltmeler için hâlâ on işletim sistemine yönelik not tutuyorum.

{{< post-figure src="images/posts/linux-bsd-sunos/os-polyglots-2026-12-18.png" alt="OS Polyglots, 18 Aralık 2026. Shinobi Relays 15 platform adı ve 236,8 Mbit/s bant genişliği kapasitesiyle birinci." class="post-figure--terminal" >}}
OS Polyglots, 18 Aralık 2026. Herkese açık 17 aktarıcıdan üçü Linux bildirdi. Diğer 14'ünün her biri farklı bir platform adı bildirdi.
{{< /post-figure >}}

{{< post-figure src="images/posts/linux-bsd-sunos/non-linux-powerhouses-2026-12-18.png" alt="Non-Linux Powerhouses, 18 Aralık 2026. Shinobi Relays, Linux dışı olarak sınıflandırılan 14 girişle üçüncü sırada." class="post-figure--terminal" >}}
Üçüncü ve dördüncü satırın ikisinde de 14 yazıyor. Bu tablo aktarıcıları, üstteki tablo ise farklı adları sayıyor.
{{< /post-figure >}}

{{< post-figure src="images/posts/linux-bsd-sunos/diversity-2026-12-18.png" alt="Diversity All-Rounders, 18 Aralık 2026. 88 puan, 16 ülke, 15 platform adı, 12 otonom sistem ve 17 aktarıcı ile birincilik." class="post-figure--terminal" >}}
[Çeşitlilik puanı]({{< relref path="posts/diversity-first.md" lang="tr" >}}) 100 üzerinden 88'de kaldı. Aktarıcılar hâlâ aynı 16 ülke ve 12 otonom sisteme dağılmıştı.
{{< /post-figure >}}

## Kaynaklar

[^tor-platform-diversity]: Tor Project, [“Technical Considerations: Choosing an Operating System”](https://web.archive.org/web/20260520034931/https://community.torproject.org/relay/technical-considerations/).

- Tor Project, [“How to Verify Tor Source Code”](https://web.archive.org/web/20260611184227/https://support.torproject.org/little-t-tor/getting-started/verifying/#bsd-linux)
- Tor Project, [“Expectations for Relay Operators”](https://web.archive.org/web/20260529215252/https://community.torproject.org/policies/relays/expectations-for-relay-operators/)
