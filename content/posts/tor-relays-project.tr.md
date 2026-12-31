---
title: "İyiliğin karşılığını vermek: Hep istediğim Tor aktarıcı altyapısını kurmak"
seo_title: "Tor Guard Relay'i neden geliştirdim?"
date: 2025-11-01
lastmod: 2026-12-18T22:13:00+09:00
description: "Tor küçük yaşta internet kısıtlamalarını aşmamı nasıl sağladı ve bu deneyim daha sonra nasıl tor-guard-relay ile Shinobi Relays ağına dönüştü?"
summary: "Sıradan bağlantının ulaşamadığı yerlere bir zamanlar Tor sayesinde ulaştım. Yıllar sonra bu iyiliğin karşılığını köprülerle, herkese açık aktarıcılarla ve şeffaf altyapıyla vermek için tor-guard-relay'i geliştirdim."
image: "images/posts/tor-relays-project/cover.jpg"
image_alt: "CRT ekranındaki soğandan çıkan ışıklı kablonun gün batımındaki şehri dolaşmasını izleyen okuyucu"
thumbnail: "images/posts/tor-relays-project/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "privacy", "open-source", "docker", "self-hosting"]
toc: true
pinned: true
---

{{< release-update page="posts/v2.2.1" label="Tor Guard Relay v2.2.1 yayımlandı" >}}Tor 0.4.9.15+ ve doğrulanmış asıl kaynak derlemeleriyle. Kılavuz, yükseltme sırasında aktarıcı kimliğinizi ve yapılandırmanızı nasıl koruyabileceğinizi anlatıyor.{{< /release-update >}}

Tor'u altyapı olarak anlamadan yıllar önce kullanıcı olarak tanıyordum.

{{< post-figure src="images/posts/tor-relays-project/cover.jpg" alt="CRT ekranındaki soğandan çıkan ışıklı kablonun gün batımındaki şehri dolaşmasını izleyen okuyucu" class="post-figure--wide" >}}
{{< /post-figure >}}

Hâlâ her gün Tor Browser kullanıyorum. Aktarıcı işletmek Tor'la kullanıcı olarak kurduğum ilişkiyi değiştirmedi. Daha ziyade açtığım her devrenin arkasındaki insanların ve sistemlerin daha fazla farkına varmamı sağladı.

Daha gençken devletin kısıtlamaları yüzünden internetin bazı bölümlerine normal bir bağlantıyla ulaşamıyordum. Tor bana başka bir yol verdi. Teorik bir gizlilik aracı veya güvenlik kılavuzundaki bir şemadan ibaret değildi. Başka türlü ulaşamayacağım bilgilere gerçekten ulaşmamı sağlayan bir şeydi.

O kısıtlamalarla büyümek, zamanla gizlilik ve güvenliğin benim için ne anlama geldiğini de şekillendirdi. Gizlilik saklayacak bir şeyimin olmasıyla ilgili değildi. Gereksiz gözetim, neleri görmeme izin verileceğine karar vermeden okuyabilmek, öğrenebilmek ve keşfedebilmekti. Güvenlik, bu özgürlüğü güvenilir kılan şeydi. Bağlantımı koruyan araçların kendilerine güvenen kişiyi gizlice açığa çıkarmayacağına inanmamı sağlıyordu. Bunlar teknik ilgi alanlarına dönüşmeden çok önce kişisel değerlerim olmuştu.

Bazen Tor'un kendisi de normal yoldan bağlanamıyordu. Böyle olduğunda [Tor Project'ten köprü istemeyi](https://bridges.torproject.org/) ve yeniden denemeyi öğrendim. O zamanlar bir köprüyle takılabilir taşıma yöntemi (pluggable transport) arasındaki fark beni ilgilendirmiyordu. Bildiğim tek şey doğrudan bağlantının başarısız olduğu, köprünün bana başka bir giriş yolu sunduğuydu.

Tor Browser'daki o küçük değişikliğin arkasında neler olduğunu sonradan anladım. Köprü, sıradan bir aktarıcı gibi herkese açık listede yer almayan bir giriş noktası. Bu, sansürcünün herkese açık listeden bütün adresleri engellemesini zorlaştırıyor. Ancak adresi daha az görünür tutmak sorunun sadece bir bölümü. Sansürcü bağlantının kendisini de inceleyip Tor trafiğinin şeklini tanımaya çalışabilir.

Takılabilir taşıma yöntemleri burada işe yarıyor. Bağlantının ağda nasıl göründüğünü değiştirip Tor olduğunu anlamayı zorlaştırıyorlar. obfs4 trafiği rastgele veri gibi gösteriyor ve etkin sondalama yoluyla köprü keşfetme girişimlerine karşı direnç sağlıyor. WebTunnel, Tor bağlantısının bir web sitesine yapılan sıradan HTTPS trafiği gibi görünmesini sağlıyor. Snowflake, gönüllüler tarafından çalıştırılan kısa ömürlü vekil sunucular üzerinden Tor'a ulaşıp bağlantıyı görüntülü aramaya daha çok benzetiyor. meek ise bir bulut veya CDN sağlayıcısı üzerinden büyük bir web sitesine yapılan sıradan erişim izlenimi veriyor. Farklı yöntemler kullanmalarının sebebi, sansürün bir ağdan ve ülkeden diğerine değişmesi. Bir yerde çalışan yöntem başka bir yerde engellenebilir.[^tor-circumvention]

Bu yöntemlerin hiçbiri sansürü ortadan kaldırmaz. Seçici engellemeyi zorlaştırıp maliyetini artırırlar; özellikle gizlenmiş bağlantıyı engellemek sıradan internet kullanımını da sekteye uğratacaksa. Benim için sonuç çok daha basitti: köprü, engellenmiş bir bağlantıyı çalışan bir bağlantıya çevirebiliyordu. Bir yerlerdeki gönüllünün, muhtemelen hiç tanışmayacağı insanlar için bir yolun açık kalmasını seçtiğini sessizce kanıtlıyordu.

Bağlandıktan sonra bazen Tor Browser'da ziyaret ettiğim sitenin devre gösterimini açardım. İlk aktarıcıdan devrenin ortasına, oradan da nihayet hedefe ulaşan çıkışa giden yolu takip edebiliyordum. İlk başta bunlar ekrandaki aktarıcı adları, ülkeler ve çizgilerden ibaretti. Sonradan o çizgilerin neleri temsil ettiğini anladım: aktarıcı işletmecilerinin sağladığı bant genişliği, sunucular, bakım, maliyet ve üstlendikleri risk.

O ekran herkese açık internete ulaşan bir devreyi gösteriyordu. Onion hizmeti devreleri farklı çalışıyor. Tor ağının içinde kalıyor ve çıkış aktarıcısı kullanmıyorlar.

Bu bende iz bıraktı. İnternete erişimim, açık bir interneti desteklemeye değer bulan gönüllülere bağlıydı. Yaptıkları iş bana gizlilik ve güvenliğin yalnızca ilkelerle sürdürülemeyeceğini gösterdi. Altyapıyı kurmaya, işletmeye, bakımını yapmaya ve savunmaya hazır insanlar gerekiyor.

O iyiliğin karşılığını vermek istedim. Aynı tür engellemelerle karşılaşan kişilere köprü işletmek, her devrenin arkasındaki ağı güçlendirmek için giriş ve orta aktarıcıları çalıştırmak, son atlamanın sorumluluğunu alacak çıkış aktarıcıları sunmak istedim. Bir rozet veya yüksek düğüm sayısı uğruna değil. Çünkü her rol, bir zamanlar benim de aralarında olduğum başka insanların erişimini mümkün kılmıştı.

İstek konteynerden daha önce vardı. Konteyner, onu sonunda hayata geçirmeme yarayan araç oldu.

Kasım 2025'te tor-guard-relay'in [ilk sürümünü duyurdum](https://web.archive.org/web/20260717145712/https://infosec.exchange/@r3bo0tbx1/115473541878451693). Birkaç pratik amaca odaklanıyordu: tek komut, öngörülebilir yapılandırma, kullanışlı tanılama ve Raspberry Pi'den sıradan bir VPS'e kadar farklı ortamlarda çalışabilen imaj.

Haziran 2026'da [v2.0.0 sürümünü çıkardığımda](https://github.com/r3bo0tbx1/tor-guard-relay/releases/tag/v2.0.0) proje giriş, orta ve çıkış aktarıcılarıyla obfs4 köprüleri için tek konteynere; altı işletmeci aracına; birden fazla mimari için derlemelere; otomatik sürüm ve güvenlik işlemlerine; dağıtım şablonlarına ve farklı sağlayıcılarla ülkelere yayılmış gerçek bir ağa dönüşmüştü.

Bu, büyürken güvendiğim bir aracın, ona ihtiyaç duyacak bir sonraki kişi için sağlayabildiğim bir altyapıya dönüşmesinin hikâyesi.

## Gizliliğin mazerete ihtiyacı yok

Gözetim karşısında “saklayacak bir şeyim yok” sözünü hiçbir zaman bir yanıt olarak kabul etmedim. Gizliliğin yalnızca suçluluğu gizlemeye yaradığı şeklinde yanlış bir öncülden başlıyor. Privacy Guides bu ayrımı açıkça ifade ediyor: “Gizlilik ile sır saklamayı birbirine karıştırmamalısınız.”[^privacy-guides] Herkes tuvaletin ne işe yaradığını bilse de kapısını kapatıyoruz. Kapı bir suçun kanıtı değil. O bir sınır ve bu sınırı kendimizin seçebilmesi insan olmamızın bir parçası.

Daniel Solove bu savın neden işlemediğini anlatıyor. Gizliliği, gözetimin bir suçu ortaya çıkarıp çıkarmadığına indirgiyor; verilerin birleştirilmesini, kötüye kullanımını, hataları, yıldırmayı ve gözlemlenmenin meşru davranışları nasıl değiştirdiğini görmezden geliyor.[^solove] BM de iletişimin ele geçirilebileceği ihtimalinin bile ifade ve örgütlenme üzerinde caydırıcı etkisi olabileceği uyarısında bulundu.[^un-privacy] Bruce Schneier siyasi seçimi açıkça özgürlük ile kontrol arasındaki bir tercih olarak tanımlıyor.[^schneier]

Anonimlik doğası gereği şüpheli ya da kanun dışı değil. ABD Yüksek Mahkemesi *McIntyre v. Ohio Elections Commission* davasında anonimliği çoğunluğun misillemesine karşı bir koruma olarak tanımladı.[^mcintyre] Federalist Makaleler Publius takma adıyla yayımlandı. İnsan Hakları Evrensel Beyannamesi'nin 12. maddesi ise insanların özel hayatlarına keyfî müdahaleye karşı korunmasını öngörüyor.[^federalist-papers][^udhr]

Tor, sıradan insanlara gereksiz yere açığa çıkmadan hareket etme, okuma ve iletişim kurma alanı tanıyan bu geleneğin bir parçası. Tor'un kurucularından Roger Dingledine aracın amacını, yasalara uymak isteyen sıradan insanları korumak olarak tanımladı.[^tor-purpose] Edward Snowden daha sonra aynı düşünceyi başka bir hak üzerinden anlattı: Saklayacak bir şeyiniz olmadığı için gizliliği önemsiz saymak, söyleyecek bir şeyiniz olmadığı için ifade özgürlüğünü önemsiz saymak gibi.[^snowden]

Bunların hiçbiri benim için soyut değil. {{< project-stat key="countries" >}} ülkede köprü ve herkese açık aktarıcı işletiyorum. İnsanlar bu altyapıya açıkça konuşmanın, özgürce okumanın veya kalıcı iz bırakmadan bağlanmanın sonuç doğurabileceği yerlerden erişebilir. Ben de hukuki adım yerine bir takma adla yazıyorum. Bu aldatma değil; kamuya açtığım çalışmalarla kendime ayırdığım hayat arasındaki sınır. Publius benzetmesi aynı öneme sahip olduğumu iddia etmek için değil. Fikirlerin ve kamuya açık çalışmaların, ardındaki insanı kamunun malı hâline getirmeden kendi başına var olabileceğini teslim ediyorum.

Gizlilik ve anonimlik sorun çıktıktan sonra başvurulacak acil durum araçları değil. İktidar düşünme, konuşma, öğrenme ve örgütlenme gibi sıradan davranışların izin gerektirdiğine karar vermeden önce, bunları mümkün kılan temelin parçası. Tor altyapısı işletmek bu yüzden bana birkaç sunucu çalıştırmaktan çok, bir zamanlar benim de güvendiğim bir sözü tutmak gibi geliyor.

## Projenin bugünkü hâli

{{< tor-project-status variant="badges" >}}

Proje istatistiklerinin son doğrulandığı tarih: {{< project-stat key="verified-date" >}}.

- son doğrulanmış kararlı sürüm {{< project-stat key="release" >}}
- tek imaj giriş, orta, çıkış ve obfs4 köprü modlarını destekliyor
- AMD64 ve ARM64 için stable ve edge derlemeleri yayımlanıyor
- imaj dokuz BusyBox uyumlu işletmeci aracını içeriyor
- Docker Hub'da {{< project-stat key="docker-pulls" >}} imaj indirmesi kaydedilmiş
- açık envanter {{< project-stat key="countries" >}} ülkeye yayılan {{< project-stat key="nodes" >}} aktarıcı ve köprüyü kapsıyor

İmaj indirme sayısı benzersiz işletmeci veya aktif aktarıcı sayısı değil. Yine de teşvik edici bir sayı. Projenin, en baştaki geliştirme gerekçesini oluşturan altyapının dışında da kullanıldığını gösteriyor.

Bu veriler projenin sürüm bilgilerini, tuttuğum filo envanterini ve kamuya açık ağ gözlemlerini birleştiriyor. Hepsinin kanıtladığı şey aynı değil. Envanter amaçlanan altyapıyı kaydediyor; Onionoo ve bağımsız ölçümler herkese açık Tor ağının şu an neyi gözlemleyebildiğini gösteriyor.

{{< post-figure src="images/posts/tor-relays-project/shinobi-relays-dashboard.png" alt="25 düğüm, 15 Tor platform adı, 12 otonom sistem ve 16 ülkeyi gösteren Shinobi Relays genel görünümü" class="post-figure--wide" >}}
18 Aralık 2026 tarihinde [Shinobi Relays panosu](https://relays.brokenbotnet.com/). Bu önizlemede örnek durum, bant genişliği ve zaman değerleri kullanılıyor. Canlı sitede herkese açık aktarıcı ve köprü bölümlerinin ayrı kart ve tablo görünümleri bulunuyor.
{{< /post-figure >}}

## Aktarıcı işletimini tekrarlanabilir kılmak

Tek bir aktarıcı işletmek yönetilebilir bir iş. Farklı sağlayıcılarda birkaç tane çalıştırınca her tutarsızlığı görmezden gelmek daha da zorlaşıyor.

Her dağıtımda yükseltmelerden sağ çıkacak kimlik, bilerek seçilmiş rol ve çıkış politikası, doğru port ve güvenlik duvarı kuralları, korumalı anahtarlar, bant genişliği sınırları, izleme ve başarısız başlangıcı tanılamaya yetecek bağlam gerekiyor. Köprüler takılabilir taşıma yöntemini, birden fazla herkese açık aktarıcı ise aile üst verisini beraberinde getiriyor. Farklı sağlayıcılar farklı ağ ve depolama davranışları getiriyor.

Makine eklerken kendimi aynı işi tekrar tekrar yaparken buldum. Ufak farklılıklar birikiyor, belgeler gerçek durumdan uzaklaşıyor ve sorun gidermeye başlamak için çoğu zaman elimde yalnızca bir konteyner günlüğü oluyordu. `tor-guard-relay` filonun dağıtımı ve bakımı için tutarlı bir temel hâline geldi.

İşletmecinin sorumluluğunun yerini almıyor. Ana makinenin çekirdeği, güvenlik duvarı, kalıcı depolama, yedekler, izleme, sağlayıcı politikası, kötüye kullanım yönetimi ve hukuki bağlam, özellikle çıkış aktarıcılarında, hâlâ işletmeciye ait.

## Tek imaj, dört mod

Rol `TOR_RELAY_MODE` ile seçiliyor:

- çıkış olmayan herkese açık aktarıcılar için `guard` veya `middle`
- açıkça yapılandırılmış çıkış aktarıcısı için `exit`
- Lyrebird kullanılarak işletilen obfs4 köprüsü için `bridge`

İşletmeciler ortam değişkenlerinden yapılandırma üretebilir ya da eksiksiz bir `torrc` dosyası bağlayabilir. İlk yöntem tekrar eden kurulum işini azaltıyor; ikincisi dahili seçenekler yetmediğinde tam kontrol sağlıyor.

En basit giriş aktarıcısı dağıtımı şöyle görünüyor:

```bash
docker run -d \
  --name tor-relay \
  --network host \
  --restart unless-stopped \
  -e TOR_RELAY_MODE=guard \
  -e TOR_NICKNAME=MyRelay \
  -e TOR_CONTACT_INFO="email:operator[]example.com" \
  -v tor-data:/var/lib/tor \
  r3bo0tbx1/onion-relay:latest
```

Bu yalnızca giriş örneği; eksiksiz bir üretim kontrol listesi değil. [Dağıtım belgeleri](https://github.com/r3bo0tbx1/tor-guard-relay/blob/main/docs/DEPLOYMENT.md) Compose, Cosmos Cloud, Portainer, kalıcı yapılandırma, izleme ve birden çok aktarıcı düzenini kapsıyor.

Aynı kararlı sürüm `ghcr.io/r3bo0tbx1/onion-relay:latest` olarak da mevcut. Edge sürümünü test eden işletmeciler `ghcr.io/r3bo0tbx1/onion-relay:edge` kullanabilir.

Çalışma zamanı imajı Alpine tabanlı. v2.2.1'den beri Tor, kimliği doğrulanmış asıl sürümden derlenip ilgili Alpine tabanı için paketleniyor; Lyrebird ayrı bir Go derleme aşamasında derleniyor. Derleyiciler ve derleme bağımlılıkları son imajın dışında kalıyor. Tor, `tini` altında yetkisiz `tor` kullanıcısıyla çalışıyor; veri ve anahtar dizinlerinde kısıtlı izinler bulunuyor. Sıkıştırılmış imaj boyutu mimariye, çeşide ve yeniden derlemeye göre değişiyor.

Aralık ayında 0.4.9.18 güncellemesini örnek alarak [Tor Source Update'in her sürümü nasıl kontrol ettiğini]({{< relref path="posts/tor-source-update.md" lang="tr" >}}) yazdım.

## Tor başlamadan önce neler oluyor?

Giriş noktası, görünür altı aşamadan geçiyor:

1. Çalışma zamanı dizinlerini oluştur ve incele.
2. İzinleri sıkılaştır ve mevcut Happy Family anahtarlarını tespit et.
3. Bağlanmış `torrc` dosyasını kullan veya ortamdan bir tane oluştur.
4. Etkin yapılandırmayı `tor --verify-config` ile doğrula.
5. İmaj sürümünü, mimariyi, aktarıcı modunu ve yapılandırma kaynağını bildir.
6. Kullanılabilir tanılama araçlarını listele ve Tor'u başlat.

Ortamdan oluşturulan yapılandırmalar yazılmadan önce kontrol ediliyor. Aktarıcı modları, takma adlar, iletişim bilgileri, portlar ve bant genişliği değerleri açık doğrulamaya tabi. Köprü işletmecileri ek `OBFS4V_*` seçenekleri iletebilir fakat ad ve değerleri denetleniyor; ortaya çıkan Tor seçeneğinin de izin listesinde olması gerekiyor. Bu sınırın dışındakiler bağlı bir yapılandırma dosyası gerektiriyor.

Giriş noktası ayrıca sonlandırma sinyallerini iletiyor, Tor'un durmasını bekliyor ve günlük takip sürecini temizliyor. Ana makine yeniden başlayana ya da güncelleme sırasında bir konteyner değiştirilene kadar gözden kaçırılması kolay ayrıntılar bunlar.

## “Kendi kendini iyileştirme” aslında ne demek?

Docker sağlık kontrolü, ilgili Tor sürecinin çalıştığını doğruluyor ve etkin `torrc` dosyasını beş dakikada bir denetliyor. Eksik süreç veya eksik, okunamaz, boş ya da geçersiz yapılandırma kontrolün başarısız olmasına neden olur. Art arda üç başarısızlık konteyneri sağlıksız olarak işaretler.

> Sağlıksız bir konteyner Docker tarafından otomatik olarak yeniden başlatılmaz. Sağlık kontrolü kanıt sağlar. Sonraki adımı sürecin yaşam döngüsü, izleme ve dağıtım platformu belirler.[^docker-restart]

Tor süreci sonlanırsa giriş noktası da onunla birlikte sonlanır. Yapılandırılmış bir yeniden başlatma politikası temiz bir konteyner başlatabilir. Tor çalışmaya devam eder ama sağlık kontrolü başarısız olursa Docker bu durumu, bir orkestratör veya dış izleme sisteminin harekete geçebilmesi için gösterir.

Projenin kurtarma modeli bu: başlangıçta hatada hızlıca durmak, çalışırken yararlı durumu yayımlamak, süreç sınırlarını düzgün tutmak ve dağıtım platformunun kendi politikasını uygulamasına izin vermek. “Kendi kendini iyileştirme” tekrar eden bir arızayı sonsuz yeniden başlatma döngüsünün arkasına saklamak olmamalı.

## İşletmeciye yönelik tanılama

İmaj dokuz küçük işletmeci aracı içeriyor:

| Komut | Anlamı |
| --- | --- |
| `status` | Süreç, başlangıç, ORPort öz sınaması, kimlik, yapılandırma, aile durumu, hata ve uyarıların okunabilir yerel özeti. |
| `health` | İzleme ve otomasyon için yerel süreç durumunun ve günlüklerden türetilen aktarıcı durumunun makine tarafından okunabilir JSON anlık görüntüsü. |
| `doctor` | Mevcut çalıştırmaya ilişkin tanılama ve önerilen sonraki işlemler; `--json` yapılandırılmış sağlık değerlendirmesini sunar. |
| `config` | Yapılandırmayı doğrula, değerleri gizleyerek yönerge adlarını karşılaştır ya da yapılandırma sahipliğine göre doğrulanmış bir adayı uygula. |
| `refresh` | Etkin `torrc` dosyasını doğrula, Tor sürecini değiştirmeden yeniden yükle ve PID ile çalışma süresinin korunduğunu denetle. |
| `fingerprint` | Aktarıcı takma adı, tam parmak izi ve Tor Metrics sorgu bağlantısı. |
| `bridge-line` | Köprü modu için üretilmiş obfs4 istemci köprü satırı ve paylaşma rehberi. |
| `gen-auth` | Nyx için ControlPort parolası ve `HashedControlPassword` değeri. |
| `gen-family` | Happy Family anahtarı ve `FamilyId` oluşturma; mevcut aile yapılandırmasının incelenmesi. |

Bunları `docker exec tor-relay <command>` ile çalıştırın. Adlandırılmış bir Happy Family anahtarı oluşturmak için `docker exec tor-relay gen-family MyRelays` kullanın.

[v2.2.0 güncellemesi](/2026/10/10/v2.2.0/) `doctor` ve `config` araçlarını, mevcut çalıştırmanın sağlık kanıtını, ana makine tarafındaki şifreli kurtarmayı ve filo envanterini getirdi. Yazısında gerçek v2.2.0 dağıtımı ile arşiv doğrulamasına ait görüntüler var. v2.2.1 bu özellikleri koruyor, köprü ve çıkış tanılamalarını include dosyaları dâhil Tor'un etkin yapılandırmasından okuyor. Aşağıdaki v2.1.0 örnekleri ve ekran görüntüleri önceki sürümün tarihsel kaydı olarak duruyor.

v2.1.0'da `status` sürecin çalışma süresi değerini, sayısal hata toplamını ve Tor'un kendi öz sınamasıyla kaydettiği ORPort sonucunu bildiriyor:

```text
$ docker exec tor-relay status
Status: RUNNING (PID: 123)
Bootstrap: 100% COMPLETE
ORPort: REACHABLE (Tor self-test)
Nickname: MyGuardRelay
Errors: 0
Uptime: 2d 14h 30m
```

Aynı bilgiler izleme için geçerli JSON biçiminde de mevcut:

```json
{
  "status": "up",
  "pid": 123,
  "uptime": "2d 14h 30m",
  "bootstrap": 100,
  "reachable": "true",
  "errors": 0,
  "nickname": "MyGuardRelay",
  "tor_version": "0.4.9.1",
  "relay_mode": "guard",
  "build_version": "2.1.0",
  "config_source": "environment"
}
```

`reachable` değeri yeni bir dışarıdan erişim sınamasının değil, Tor'un günlükten türetilen ORPort öz sınamasının sonucu. Sayısal `errors` değeri sayı sıfırken de geçerli; `uptime` boş bırakılmak yerine çalışan süreçten hesaplanıyor.

`refresh` komutu, etkin `torrc` dosyasında zaten yapılmış değişiklikler için kontrollü bir yeniden yükleme sağlıyor:

```bash
docker exec tor-relay refresh
```

Bir sinyal göndermeden önce etkin yapılandırmayı bulup ona karşı `tor --verify-config` komutunu çalıştırıyor. Yapılandırma geçerliyse ilgili Tor PID'sine `SIGHUP` gönderiyor. Ardından PID'nin ve süreç başlangıç zamanının değişmediğini doğruluyor. Böylece Tor'un birikmiş çalışma süresini kaybetmeden yeniden yüklediğini gösteriyor. Geçersiz yapılandırma sinyal gönderilmeden önce reddedildiği için çalışan aktarıcı var olan yapılandırmasıyla devam ediyor. Ortam değişkenlerindeki değişiklikler hâlâ konteynerin yeniden oluşturulmasını gerektiriyor; çünkü bu değerler başlangıçta yapılandırmaya işleniyor.

JSON raporu süreç durumu, çalışma süresi, başlangıç yüzdesi, Tor'un günlükten türetilen ORPort öz sınaması, hata sayısı, takma ad, parmak izi, Tor sürümü, aktarıcı modu, imaj derleme sürümü ve yapılandırma kaynağını içeriyor. Bu, yayımlanan ORPort için yeni bir dış sınama değil, yerel işletim kanıtı. Son iki alanın önemi şu: “Bu hangi imaj?” ile “Bu yapılandırma nereden geldi?” birer olay müdahalesi sorusu, görünüşten ibaret üst veri değil.

{{< post-figure src="images/posts/tor-relays-project/onion-relay-operations.png" alt="Nyx, ShinobiKenshin bant genişliği ve konsensüs bayraklarını JSON sağlık çıktısı ve okunabilir durum özeti üzerinde gösteriyor." class="post-figure--wide" >}}
[ShinobiKenshin](https://metrics.1aeo.com/relay/64CE119D87F0A28F31D74280FB9675D880CA4BFA/) üç işletmeci görünümüyle. Nyx canlı bant genişliği ile konsensüs bayraklarını, `health` ve `status` ise aktarıcı durumunu makine ve işletmecinin rahat okuyabileceği biçimlerde sunuyor.
{{< /post-figure >}}

obfs4 köprüleri için `bridge-line`, oluşturulan taşıma durumunu okuyor ve paylaşım rehberiyle birlikte istemci satırını üretiyor. Adres, port, parmak izi, sertifika ve taşıma değerlerinden oluşan koleksiyonu işletmecinin doğrulayıp özel olarak dağıtabileceği bir şeye dönüştürüyor.

{{< post-figure src="images/posts/tor-relays-project/obfs4-bridge-line.png" alt="Adres, port, parmak izi ve sertifika bilgileri gizlenmiş Kage-Bridge bridge-line çıktısının ardından özel paylaşım talimatları yer alıyor." >}}
Kage-Bridge için ayrıntıları gizlenmiş bir `bridge-line` sonucu. Komut, adres, port, parmak izi, obfs4 sertifikası ve taşıma parametrelerini Tor Browser için istemci satırına dönüştürüyor, bunu özel olarak paylaşmanın yolunu gösteriyor.
{{< /post-figure >}}

## Parmak izi listelerini tekrar yazmadan aktarıcı aileleri

Tor'un Happy Families tasarımı, her aktarıcının parmak izini diğer bütün aktarıcıların `MyFamily` listesine kopyalamak gibi kırılgan bir işin yerini alıyor. İşletmeci bir aile anahtarı oluşturuyor, base64 biçimindeki `FamilyId` değerini alıyor ve doğrulanabilir bu aile kimliğini katılan her aktarıcı için kullanılabilir kılıyor.

Proje `gen-family` ile anahtar oluşturma ve incelemeyi, otomatik anahtar tespitini, ayrıca Tor'un 43 karakterlik dolgusuz base64 biçimine göre `TOR_FAMILY_ID` kontrolünü destekliyor. Tor'un geçiş döneminde eski `MyFamily` bildirimi gerekli kalıyor. [Ayrıntılı geçiş kılavuzu](/2026/03/02/happy-families/) ortak anahtarın dağıtımını, `FamilyId` yapılandırmasını, `MyFamily` değerinin korunmasını ve yayımlanan aile sertifikasının doğrulanmasını anlatıyor.[^family-id-guide]

## Test ve sürüm otomasyonu

Depoda Docker CLI, Compose, Cosmos Cloud, Portainer, çoklu aktarıcı dağıtımları, çıkış aktarıcısı bildirimleri ve Nyx izleme için örnekler var. İmajları test etmek ve yayımlamak için kullanılan kontroller de aynı depoda.

Bir imaj yayımlanmadan önce doğrulama iş akışı şunları yapıyor:

- Dockerfile dosyalarını Hadolint ile kontrol ediyor ve ShellCheck uyarılarını zorunlu kılıyor.
- Sabitlenmiş kaynakları, belgeleri, dağıtım şablonlarını ve regresyon testlerini doğruluyor.
- AMD64 ve ARM64 için stable ve edge adaylarını derliyor, davranış kabul testlerini çalıştırıyor.
- Tor sürümünü, tanılama araçlarını, kaynak kökenini, derleme üst verilerini ve dosya sahipliğini doğruluyor.
- Taşıma bağımlılıklarını denetliyor ve adayları incelenen güvenlik politikasına göre tarıyor.

Sürüm işleri tam matristen geçen adayların tam kendisini yayıma yükseltiyor. BuildKit köken bilgisi ve SBOM ekliyor, GitHub sürümü her iki çeşide ait indirilebilir CycloneDX ve SPDX envanterleri içeriyor. Stable imajlar paketler yenilenerek her hafta yeniden derleniyor; edge daha sık derleniyor. Zamanlanmış yeniden derlemeler ve boş `source_tag` ile elle başlatılan yeniden derlemeler, en son yayımlanmış sürümün imaj ad alanı altında kaydedilen `main` commit'ini kullanıyor. Açıkça belirtilen `source_tag` başlangıçtaki etiketli kaynağı seçiyor. Kaydedilen kaynak commit'i neyin derlendiğini belirtiyor ve yeniden derleme Git sürüm etiketini hiçbir zaman hareket ettirmiyor.

İmaj deposu bakımı, mevcut AMD64/ARM64 imaj grafiklerini ve incelenmiş dağıtım/geri alma kimliklerini koruyor. Kullanımdan kaldırılan imajları silmek için herkese açık duyurunun ardından öngörülen süre, güncel eksiksiz dağıtım koruması ve değişmemiş temizlik planı da gerekli. Envanter işleminin başarılı olması tek başına herhangi bir şeyin silindiğini ortaya koymuyor.

İmaj yayımlamak sürümün yalnızca bir parçası. Zaman içinde güvenli işletimi mümkün kılan, testler, köken bilgisi, yükseltme yolu ve belgelenmiş arıza davranışı.

## Konteynerden gerçek bir ağa

[Shinobi Relays](https://relays.brokenbotnet.com/) işlettiğim altyapının herkese açık görünümü. Güncel envanterinde {{< project-stat key="countries" >}} ülke, {{< project-stat key="autonomous-systems" >}} otonom sistem ve {{< project-stat key="platforms" >}} işletim sistemi ailesine dağılmış {{< project-stat key="bridges" >}} obfs4 köprüsü ile {{< project-stat key="public-relays" >}} herkese açık aktarıcı var. Pano, IPv6 için yapılandırılmış {{< project-stat key="ipv6-enabled" >}} aktarıcı ve köprü listeliyor. Bunların dışarıdan erişilebilir kalıp kalmadığını doğrulamak için herkese açık Onionoo verileri ve özel köprü izlemeleri gerekiyor.

[Shinobi Relays kaynak kodu](https://github.com/r3bo0tbx1/shinobi-relays) bilerek bağımlılıksız tutuluyor. Aktarıcı kartları, toplamlar, filtreler ve dağılım özetleri, elle eşitlenen birkaç bölüm yerine tek bir veri dizisinden oluşturuluyor.

Yapılandırılmış niyet, gözlenen durumdan ayrı tutuluyor. Bir makine yapılandırmasında `guard` yazdığı için çalışan bir Guard olarak sunulmuyor. Çevrimiçi olma durumu, konsensüs bayrakları, ilk ve son görülme zamanları Tor'un Onionoo hizmetinden geliyor. Ağın şu an gördüklerini ancak ağ doğrulayabilir.

Burada çeşitlilik, salt örnek sayısından daha önemli. Tek bir sağlayıcı, yetki alanı veya işletim sisteminde yoğunlaşan yirmi aktarıcı aynı arıza alanlarını paylaşır. Amaç, o alanlardan biri arızalandığında yararlı kalabilen altyapı.

## Bağımsız doğrulama

Filonun bağımsız bir [1AEO ölçüm sayfası](https://web.archive.org/web/20260717141247/https://metrics.1aeo.com/relays.brokenbotnet.com/) da var. Bu sayfa envanterime güvenmek yerine herkese açık aktarıcıları Tor verilerinden denetliyor. Rapor; AROI ve CIISS v3 iletişim kaydını, aktarıcı aile kanıtını, coğrafi ve ağ çeşitliliğini, platformları, çalışma süresini ve ölçülen bant genişliğini doğruluyor.

17 Temmuz 2026 veri anlık görüntüsünde 1AEO, herkese açık on altı aktarıcının tamamını görüyor ve başarıyla doğruluyor. Sekiz köprü tasarım gereği görünmüyor; köprüler herkese açık konsensüste listelenmiyor.

{{< post-figure src="images/posts/tor-relays-project/1aeo-independent-validation.png" alt="1AEO iletişim ve ağ genel görünümü, on beş konumdaki relays.brokenbotnet.com'a ait herkese açık on altı aktarıcının tamamını doğruluyor." class="post-figure--wide" >}}
17 Temmuz 2026 tarihli 1AEO görünümü herkese açık aktarıcıların tamamını doğruluyor. Panom amaçlanan altyapıyı belgeliyor; Onionoo ve 1AEO herkese açık Tor ağının doğrulayabildiği şeyleri gösteriyor.
{{< /post-figure >}}

Bu kanıtın da sınırları var. Herkese açık ölçümler özel köprülerin erişilebilirliğini, yedeklerin kalitesini, sağlayıcıların bağımsızlığını veya farklı markalanmış iki hizmetin ortak bir üst kontrol düzlemini paylaşıp paylaşmadığını doğrulayamaz.

## İşletirken neler öğrendim?

Projeyi işletmek hangi ayrıntılara dikkat ettiğimi değiştirdi:

- **Sağlıksız durum sorunu çözmez.** Docker başarısız sağlık kontrolünü bildiriyor, ama konteyneri otomatik olarak yeniden başlatmıyor. Sonraki adıma hâlâ bir işletmeci, izleme sistemi ya da orkestratör karar veriyor.
- **Yapılandırmanın kökeni önemli.** Bağlı dosya ile ortamdan üretilen yapılandırma, bir gün ayrışana kadar aynı davranabilir. İşletmeci çalışan durumun hangi yoldan üretildiğini anlayabilmeli.
- **Bildirilen roller konsensüs bayrakları değil.** Giriş adayı olarak yapılandırılmış bir aktarıcı otoriteler öyle diyene kadar canlı Guard değildir.
- **Filo çeşitliliği filo büyüklüğünden önemli.** Sağlayıcı, ağ, yetki alanı, platform ve adres aileleri işletim bağımlılıklarının hepsi birer parçası.
- **Otomasyon kanıt bırakmalı.** Testler, imaj kökeni, SBOM'lar, sürüm notları ve herkese açık ağ verileri, yalnızca yeşil bir yayın işinden daha yararlı.

Sonraki aşamanın amacı mümkün olan her seçeneği eklemek değil. Daha sıkı izleme, daha az üst veri sapması, daha güvenli yükseltmeler, işletmeciye daha net geri bildirim ve imajın gerçek davranışına ayak uyduran belgeler.

Kaynak kodu, dağıtım kılavuzlarını, şablonları ve hata takip sistemini [tor-guard-relay](https://github.com/r3bo0tbx1/tor-guard-relay) deposunda bulabilirsiniz. Desteklediği altyapı Shinobi Relays üzerinden, bağımsız olarak da 1AEO üzerinden görülebilir.

Tor'un daha fazla kapasiteye ihtiyacı var, ama kapasite tek başına amaç değil. Önemli olan, dikkatle, şeffaf biçimde ve uzun vadeli işletilen çeşitli altyapı.

## Kaynaklar

[^privacy-guides]: Privacy Guides, [“Why Privacy Matters”](https://web.archive.org/web/20260716061824/https://www.privacyguides.org/en/basics/why-privacy-matters/).
[^solove]: Daniel J. Solove, [“Why Privacy Matters Even if You Have ‘Nothing to Hide’”](https://web.archive.org/web/20260704211435/https://www.chronicle.com/article/why-privacy-matters-even-if-you-have-nothing-to-hide/), *The Chronicle of Higher Education*.
[^un-privacy]: Birleşmiş Milletler İnsan Hakları Konseyi, [“The Right to Privacy in the Digital Age”](https://web.archive.org/web/20260504060931/https://www.ohchr.org/sites/default/files/HRBodies/HRC/RegularSessions/Session27/Documents/A.HRC.27.37_en.pdf), A/HRC/27/37.
[^schneier]: Bruce Schneier, [“Q&A with Bruce Schneier”](https://web.archive.org/web/20230605025904/https://www.schneier.com/news/archives/2009/02/qa_with_bruce_schnei_1.html).
[^mcintyre]: ABD Yüksek Mahkemesi, [*McIntyre v. Ohio Elections Commission*, 514 U.S. 334 (1995)](https://web.archive.org/web/20260630123542/https://supreme.justia.com/cases/federal/us/514/334/).
[^federalist-papers]: ABD Kongre Kütüphanesi, [“Federalist Papers: Primary Documents in American History”](https://web.archive.org/web/20260422063417/https://guides.loc.gov/federalist-papers).
[^udhr]: Birleşmiş Milletler, [“Universal Declaration of Human Rights, Article 12”](https://web.archive.org/web/20260713200629/https://www.un.org/en/about-us/universal-declaration-of-human-rights#article-12).
[^tor-purpose]: Roger Dingledine, [“Re: Tor and the National Security Letters”](https://archive.torproject.org/websites/lists.torproject.org/pipermail/tor-talk/2005-February/005029.html), Tor Project posta listesi arşivi.
[^snowden]: The Guardian, [“Edward Snowden: NSA Reform in the US Is Only the Beginning”](https://web.archive.org/web/20260425013735/https://www.theguardian.com/us-news/2015/may/22/edward-snowden-nsa-reform).
[^tor-circumvention]: Tor Project, [“Unblocking Tor”](https://support.torproject.org/tor-browser/circumvention/unblocking-tor/).
[^docker-restart]: Docker, [“Start Containers Automatically”](https://web.archive.org/web/20260706103641/https://docs.docker.com/engine/containers/start-containers-automatically/).
[^family-id-guide]: Tor Project, [“Relay Family IDs”](https://web.archive.org/web/20260515152914/https://community.torproject.org/relay/setup/post-install/family-ids/).
