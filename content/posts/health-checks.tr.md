---
title: "Tor aktarıcıları için daha güvenli konteyner sağlık kontrolleri"
seo_title: "Tor aktarıcıları için daha güvenli Docker sağlık kontrolleri"
date: 2026-01-31
lastmod: 2026-10-30
description: "Tor aktarıcısındaki sağlık kontrolünün neyi kanıtlayıp neyi kanıtlayamayacağı ve izlemenin işletim arızalarını gizlemesini nasıl önleyebileceğimiz."
summary: "Yeşil görünen bir konteyner sağlıklı aktarıcı demek değildir. Faydalı sağlık kontrolleri kapsamı dar tutar, kanıt sunar ve kurtarma politikasını harekete geçmekten sorumlu sisteme bırakır."
image: "images/posts/health-checks/cover.jpg"
image_alt: "Yeşil durum ışıkları olan Tor sunucusunun yanında çıkmış Ethernet kablosunu gören sarı denetim robotu"
thumbnail: "images/posts/health-checks/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "docker", "monitoring", "health-checks", "operations"]
toc: true
draft: false
---

{{< release-update page="posts/v2.2.1" label="Tor Guard Relay v2.2.1 yayımlandı" >}}Tor 0.4.9.15+ ile birlikte. Köprü ve çıkış kontrolleri artık %include ile getirilen dosyalar da dâhil olmak üzere etkin yapılandırmayı okuyor. Erişilebilirliği hâlâ ağın dışından test ediyorum.{{< /release-update >}}

Konteyner işletiminde “sağlıklı” sözcüğüne o kadar farklı anlam yükleniyor ki.

Konteyner çalışırken Tor'un yapılandırması geçersiz olabilir. Tor çalışırken başlangıç süreci (bootstrap) takılmış olabilir. Bir aktarıcı başlangıç işlemini tamamlamış olsa da ORPort'una internetten erişilemiyor olabilir. Herkese açık bir aktarıcı erişilebilir olduğu hâlde konsensüste bulunmayabilir.

Tek bir yeşil gösterge bu katmanların hepsini kanıtlayamaz.

{{< post-figure src="images/posts/health-checks/cover.jpg" alt="Yeşil durum ışıkları olan Tor sunucusunun yanında çıkmış Ethernet kablosunu gören sarı denetim robotu" class="post-figure--wide" >}}
Faydalı bir sağlık modeli, yerel yapılandırma kontrollerini süreç, başlangıç, erişilebilirlik, konsensüs ve izleme sinyallerinden ayırır.
{{< /post-figure >}}

## Kapsamı dar ve açık tutarak başlayın

tor-guard-relay içindeki Docker sağlık kontrolü, tam olarak ilgili Tor sürecinin çalıştığını, etkin yapılandırmasının bulunduğunu, okunabilir ve boş olmadığını, ayrıca `tor --verify-config` ile doğrulandığını kontrol eder. İlgili sürecin çalışıp çalışmadığını denetleme özelliği v2.2.0'da eklendi; öncesinde yalnızca yapılandırma kontrol ediliyordu.

İmaj bu kontrolü beş dakikada bir çalıştırıyor. Zaman aşımı on beş saniye, başlangıç süresi otuz saniye ve yeniden deneme sayısı üç.

```dockerfile
HEALTHCHECK --interval=5m --timeout=15s --start-period=30s --retries=3 \
  CMD /usr/local/bin/healthcheck.sh
```

Betik yerel sürecin çalışmasını ve yapılandırmanın geçerliliğini denetliyor. Ağın çalışan bir aktarıcı görüp görmediğini ortaya koyamıyor. Başlangıç, hizmete hazır olma ve dışarıdan erişilebilirlik ayrı gözlemler olarak kalıyor.

Bu dar kapsam sonucu anlaşılır kılıyor. Sonucun erişilebilirliğin ya da konsensüsün sağlıklı olduğunun kanıtı olarak tanımlanmaması da gerekiyor.

`tor --verify-config` komutunun da sınırları var. Yapılandırmayı Tor'un okuduğu biçimde doğruluyor. Dosya sahipliğinin çalışma zamanındaki bütün yollar için doğru olduğunu, çalışan sürecin en güncel dosyayı yüklediğini veya ilan edilen herhangi bir bağlantı noktasına internetten ulaşılabildiğini kanıtlamıyor.

## Docker sağlıksız bir konteyneri onarmaz

Docker sağlık durumunu kaydeder; ancak `unhealthy` sonucu konteyneri kendiliğinden yeniden başlatmaz. Yeniden başlatma politikası, konteyner süreci sonlandığında uygulanır. Tek başına başarısız bir sağlık kontrolünü yeniden başlatmaya dönüştürmez.

İşletmeciler çoğu zaman `--restart unless-stopped` seçeneğinin her iki durumu da kapsadığını varsaydığı için bu ayrım önemlidir.

Daha güvenli model şöyle:

- Tor süreci sonlandığında giriş noktası da sonlanır.
- Docker bu süreç arızasına yapılandırılmış yeniden başlatma politikasını uygulayabilir.
- Sağlık kontrolü süreç veya yapılandırma arızasını konteyner durumu olarak yayımlar.
- İzleme sistemi ya da orkestratör, sağlıksız durumun hangi işlemi tetikleyeceğine karar verir.

Kurtarmadan sorumlu sistem açıkça belirlenmeli. Aksi takdirde ortada sahibi olmayan bir uyarı kalır.

## Sağlık durumunu katmanlarına ayırın

Aktarıcı sağlığını tek puan yerine birbiriyle ilişkili birkaç ayrı kontrol olarak görüyorum.

### Katman 1: Yapılandırma

Sorular:

- Beklenen `torrc` dosyası var mı?
- Tor kullanıcısı tarafından okunabiliyor mu?
- Boş değil mi?
- `tor --verify-config` dosyayı kabul ediyor mu?
- Dosya bağlanmış mı, yoksa ortam değişkenlerinden mi üretilmiş?

Maliyeti düşük, belirleyici ve ağ erişimi gerektirmeyen bu kontrolün konteynere yakın olması gerekir.

### Katman 2: Süreç

Sorular:

- Tor süreci çalışıyor mu?
- Sonlanıp yeniden başladı mı?
- Giriş noktası hâlâ beklenen alt süreci denetliyor mu?
- Konteyner sonlandırma sinyallerini doğru biçimde alıp iletti mi?

Süreç yaşam döngüsü, arıza olduğunda bunu görünür kılmalı. Tor öldükten sonra sarmalayıcı süreci çalışır durumda tutmak, konteyner olduğundan sağlıklı görünür.

### Katman 3: Başlangıç ve yerel durum

Sorular:

- Tor başlangıç sürecini yüzde 100'e ulaştırdı mı?
- Son günlük kayıtlarında hangi hata ve uyarılar var?
- Hangi aktarıcı modu ve imaj sürümü çalışıyor?
- Bu örnek hangi parmak izini yükledi?

tor-guard-relay bunu okunabilir `status` aracı ve JSON biçimindeki `health` çıktısıyla sunuyor:

```sh
docker exec tor-relay status
docker exec tor-relay health
```

JSON burada kullanışlı; izleme sistemi süslenmiş terminal çıktısını ayrıştırmadan alanları okuyabiliyor.

Güncel başlangıç ve ORPort öz sınaması alanları Tor'un günlüklerinden türetiliyor. Yeni bir dış erişim sınamasının sonucunu değil, Tor'un yerel olarak bildirdiği durumu anlatıyor.

Bu nedenle bir izleme çıktısı, eksiksiz kanıt olarak kabul edilmeden de işe yarayabilir:

```json
{
  "status": "up",
  "bootstrap": 100,
  "reachable": "true",
  "fingerprint": "...",
  "config_source": "environment"
}
```

### Katman 4: Dışarıdan erişilebilirlik

Sorular:

- Başka bir sistem ilan edilen ORPort'a erişebiliyor mu?
- IPv6, IPv4'ten bağımsız olarak çalışıyor mu?
- Güvenlik duvarı, sağlayıcı ACL'si, rota veya tünelde değişiklik oldu mu?

Bu kontrol ana makinenin dışından yapılmalı. Sunucunun kendi soketini test etmesi, dışarıdan gelen yolun çalıştığını kanıtlamaz.

### Katman 5: Ağın gözlemi

Herkese açık aktarıcılar için:

- Onionoo parmak izini görüyor mu?
- Aktarıcı çalışıyor mu?
- Hangi konsensüs bayrakları var?
- İlk ve son ne zaman görüldü?

Köprüler kasıtlı olarak herkese açık konsensüste görünmez. İzleme sistemi köprü kimliklerini ya da adreslerini yayımlamak yerine bu farkı gözetmeli.

## Kanıtları silen yeniden başlatma döngülerinden kaçının

Otomatik kurtarma kesinti süresini azaltabilir; ama açıkça görünen bir arızayı tekrar eden bir arızaya da çevirebilir.

Yeniden başlatmadan önce şu soruları yanıtlayacak kadar kanıt saklayın:

- Ne arızalandı?
- Hangi yapılandırma kaynağı etkindi?
- Hangi imaj sürümü çalışıyordu?
- Sorun ana makinedeki veya ağdaki bir değişikliğin ardından mı başladı?
- Aynı yeniden başlatma daha önce başarısız oldu mu?

Sınırlı sayıda süreç yeniden başlatması gerekiyorsa Docker `on-failure:N` seçeneğini destekler. Orkestratör de kendi yeniden deneme ve bekleme sınırlarını uygulayabilir. `unless-stopped` ise süreç çıkışları için kasıtlı olarak sınırsızdır. Hangi politika seçilirse seçilsin, uyarı göndermek ve kanıtları saklamak önemlidir. Süresi dolmuş bir sağlayıcı hesabı, engellenmiş port, kayıp IPv6 rotası, bozulmuş veri birimi ya da yanlış dosya sahipliği konteyner içinden onarılamaz.

| Sinyal | Harekete geçmekten sorumlu sistem |
| --- | --- |
| Tor süreci sonlanır | Docker yeniden başlatma politikası veya orkestratör |
| Konteyner sağlıksız duruma geçer | İzleme sistemi veya orkestratör |
| Başlangıç işlemi takılır | İşletmeciye uyarı ve günlük incelemesi |
| Tor, başarısız ORPort öz sınamasını bildirir | Ağ ve güvenlik duvarı incelemesi |
| Dışarıdan ORPort sınaması başarısız olur | Ana makine, rota, güvenlik duvarı veya sağlayıcı incelemesi |
| Herkese açık aktarıcı Onionoo'dan kaybolur | Yayım gecikmesine fırsat verdikten sonra işletmeci incelemesi |

## Kontrolleri iyimserliğe değil arızaya göre tasarlayın

Yararlı bir sağlık kontrolü:

1. Açıkça belgelenmiş tek bir koşulu test etmeli.
2. Hızla ve öngörülebilir bir sürede bitmeli.
3. Durumu değiştirmemeli.
4. Uygulanabilir olduğunda iş yüküyle aynı yetkilerde çalışmalı.
5. Anlamlı bir hata mesajı üretmeli.
6. En içteki kontrolde dış bağımlılıklardan kaçınmalı.
7. İzleme için daha ayrıntılı durumu ayrı sunmalı.

Bir PID var diye başarılı sonuç vermemeli, gözlem yapıyormuş gibi görünürken sistemi onarmamalı, belirsizliği tek bir “sağlıklı” etiketiyle gizlememeli.

Amaç her göstergeyi yeşile çevirmek değil. Her arızayı doğru sistemin karşılık verebileceği kadar anlaşılır kılmak.

## Bu kontroller neyi kanıtlamaz?

Geçerli yapılandırma erişilebilirliği kanıtlamaz. Çalışan süreç başlangıcın tamamlandığını kanıtlamaz. Yerel öz sınama herkese açık yolların hepsinin çalıştığını göstermez. Onionoo'da görünür olmak, yedeklerden aynı kimliğin geri yüklenebildiğini kanıtlamaz.

Her sinyal kendi dar anlamını koruyor ve o sinyale göre harekete geçme sorumluluğu belgeleniyorsa sağlık raporlaması güvenilir hâle gelir.

## Kaynaklar

- [tor-guard-relay izleme kılavuzu](https://web.archive.org/web/20260514132423/https://github.com/r3bo0tbx1/tor-guard-relay/blob/main/docs/MONITORING.md)
- [tor-guard-relay sağlık kontrolü](https://github.com/r3bo0tbx1/tor-guard-relay/blob/main/healthcheck.sh)
- [Dockerfile `HEALTHCHECK` başvuru belgesi](https://web.archive.org/web/20260716140130/https://docs.docker.com/reference/dockerfile/#healthcheck)
- [Docker yeniden başlatma politikaları](https://web.archive.org/web/20260706103641/https://docs.docker.com/engine/containers/start-containers-automatically/)
