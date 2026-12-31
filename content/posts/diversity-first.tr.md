---
title: "Aktarıcı çeşitliliği neden düğüm sayısından daha önemli?"
seo_title: "Tor aktarıcılarında çeşitlilik neden düğüm sayısından daha önemli?"
date: 2026-05-22
lastmod: 2026-12-18T22:13:00+09:00
description: "Sağlayıcıların, otonom sistemlerin, yetki alanlarının, işletim sistemlerinin ve adres ailelerinin neden etkileyici bir aktarıcı toplamından daha değerli olduğu."
summary: "Aynı arıza alanını paylaşan yirmi aktarıcı, gerçekten bağımsız ağ ve platformlara dağılmış daha küçük bir filo kadar dayanıklı değildir."
image: "images/posts/diversity-first/cover.jpg"
image_alt: "Üç ayrı adadaki deniz fenerleri fırtınada ışık saçıyor"
thumbnail: "images/posts/diversity-first/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "diversity", "networking", "infrastructure"]
toc: true
draft: false
---

Düğüm sayısını anlamak kolay. Yanlış sonucu hedefleyerek bu sayıyı yükseltmek de kolay.

Yirmi dört aktarıcı ve köprüyü gösteren bir pano, on iki gösterenden daha güçlü görünür. Ancak daha büyük filo tek sağlayıcı, tek otonom sistem, tek yetki alanı, tek işletim sistemi ya da aynı anda her yerde arızalanabilecek tek idari işleyişte yoğunlaşıyorsa bu kıyas çok az şey söyler.

Kapasite ile çeşitlilik ayrı özelliklerdir. Ağda az temsil edilen bir yerdeki aktarıcı, yalnızca istikrarlı, güvenli, erişilebilir ve işe yarar trafik taşıyabiliyorsa dayanıklılığı artırabilir. Alışılmadık konum, güvenilmez bir aktarıcının açığını kapatmaz.

{{< post-figure src="images/posts/diversity-first/cover.jpg" alt="Üç ayrı adadaki deniz fenerleri fırtınada ışık saçıyor" class="post-figure--wide" >}}
Düğüm toplamı yoğunlaşmayı gizleyebilir. Çeşitlilik, aktarıcıları bağımsız ağlara, konumlara, sistemlere ve işletmecilere dağıtır.
{{< /post-figure >}}

## Sağlayıcının adı ağın kendisi değildir

İki barındırma şirketi aynı otonom sistemden yönlendirme yapıyor olabilir. Bir yeniden satıcı, aynı üst ağ altyapısını kullanırken farklı bir mağaza adıyla karşınıza çıkabilir. Farklı şehirlerdeki sunucular da aynı kontrol düzlemine, faturalandırma hesabına, DNS sağlayıcısına, otomasyon kimlik bilgilerine, izleme hizmetine veya işletmecinin iş istasyonuna bağlı olabilir.

Dolayısıyla sağlayıcı çeşitliliğini ağ çeşitliliğine göre de kontrol etmek gerekir. Aktarıcı eklemeden önce şunları öğrenmek isterim:

- Adresi hangi otonom sistem duyuruyor?
- Sağlayıcı bir yeniden satıcı mı?
- Sunucu fiziksel ve hukuki olarak nerede?
- Ağ zaten Tor kapasitesinin büyük bir bölümünü taşıyor mu?
- Sağlayıcı, amaçlanan aktarıcı rolüne açıkça izin veriyor mu?
- IPv6 yerel olarak mı sağlanıyor, tünel üzerinden mi geliyor, yoksa kullanılamıyor mu?

Tor Project, ana makine seçerken otonom sistem ve ülke çeşitliliğinin dikkate alınmasını öneriyor. Makul bir alternatif varsa zaten yoğunlaşmış ağlardan kaçınılmasını da tavsiye ediyor.[^tor-diversity]

Sağlayıcının markasına güvenmek yerine bu iddiaları doğruluyorum. Relay Search ve Onionoo, herkese açık bir aktarıcının adresini, otonom sistemini, bayraklarını, ilk görülme zamanını ve gözlemlenen durumunu gösteriyor. Sağlayıcıların sahipliği ve yeniden satış ilişkileri ayrı kontrol gerektiriyor. Sonuç yalnızca şirket adları listesi değil, bir bağımlılık haritası.

## Coğrafya bir bayraktan ibaret değil

Ülke etiketi birkaç bağımlılığı gizleyebilir. Sunucu başka bir yetki alanı üzerinden faturalandırılıyor, başka bir yerdeki şirket tarafından yönetiliyor ya da başka bir bölgenin üst ağına bağlı olabilir.

Coğrafi dağılım yine de değerli. Bölgesel kesintiler, rota olayları, doğal afetler, yasal kararlar ve sağlayıcının politika değişiklikleri her konumu aynı ölçüde etkilemez. Mesele bayrak toplamak değil. Tek bir bölgenin veya makamın durumu değişince ortadan kalkabilecek bir filodan kaçınmak.

## İşletim sistemi çeşitliliğinin bir maliyeti var

Tor Project'in aynı rehberi, BSD ve Linux dışındaki diğer sistemlerin platform çeşitliliğini artırdığını belirtiyor. Bu, yalnızca istatistik uğruna her işletmecinin tanımadığı bir sistemi kurması gerektiği anlamına gelmez.

İşletmeci platformun bakımını yapabiliyorsa çeşitlilik işe yarar. Her sistem kendine özgü şu ayrıntıları beraberinde getirir:

- Paket veya kaynak koddan derleme yolu.
- Hizmet yöneticisi.
- Yetki ve kullanıcı modeli.
- Güvenlik duvarı sözdizimi.
- Veri dizini gelenekleri.
- Yükseltme ve geri alma prosedürü.
- Yeniden başlatma sonrasında arıza davranışı.

Bakımsız bir BSD aktarıcısı özenle bakılan bir Linux aktarıcısından iyi değildir. Çeşitliliğe işletim becerisi de dâhil olmalı.

## Adres ailesi çeşitliliği işaretlenecek bir kutu değil

IPv6, IPv4 yoluna bağımlılığı azaltabilir ama gerçek işletim koşullarında ayakta kalabildiği sürece. Yeniden başlattıktan sonra kaybolan bir yapılandırılmış adres dayanıklılık yerine kırılganlık getirir.

Her aktarıcı için IPv6'nın yerel mi yoksa tünelli mi olduğunu, nasıl geri getirildiğini ve Tor'un amaçlanan ORPort'u ilan edip ona erişebildiğini takip ediyorum. Shinobi Relays şu an IPv6 için yapılandırılmış {{< project-stat key="ipv6-enabled" >}} aktarıcı ve köprü listeliyor ama asıl yararlı ölçüm, bakım ve arızalardan sonra kaçının erişilebilir kaldığı.

## Roller bütün bağımlılıkları paylaşmamalı

Köprüler, orta aktarıcılar, giriş aktarıcısı adayları ve çıkış aktarıcıları farklı risklerle karşılaşıyor.

Zaten herkese açık bir aktarıcıyla ilişkilendirilen adresten köprü yayımlamak, sansürlenen kullanıcılar için köprünün yararını zayıflatır. Çıkış aktarıcıları, orta aktarıcıların karşılaşmadığı sağlayıcı politikası ve kötüye kullanım yönetimi baskılarıyla karşılaşır. Her rolü tek sağlayıcı veya hesap altında toplayan bir filo, ortak idari arıza noktası oluşturur.

Dolayısıyla rol çeşitliliği bağımlılık çeşitliliği de gerektirir. Temelde aynı altyapı üzerinde farklı Tor modlarını çalıştırmak yeterli değil.

## Yapılandırılmış ve gözlemlenen durumları ayrı ölçün

Envanter, yapılandırılanları sayabilir. Onionoo ile konsensüs ağın ne gördüğünü gösterir. Bu iki görünüm birbirinin yerine geçmez.

Envanteri sahiplik, amaçlanan rol, işletim sistemi, bölge ve kurtarma bilgisi için kullanıyorum. Ağ verilerini erişilebilirlik, bayraklar, ilk ve son görülme zamanları, konsensüs durumu için kullanıyorum. Böylece yalnızca bir yapılandırma dosyasından canlı bir rol iddia etmiyorum.

İşe yarar bir çeşitlilik raporu şu soruları yanıtlamalı:

1. Ağ kaç tane etkin, herkese açık aktarıcı görüyor?
2. Kaç köprü kasıtlı olarak bu görünümün dışında?
3. Hangi sağlayıcılar ve otonom sistemler ortak?
4. Hangi işletim sistemleri ve hizmet modelleri ortak?
5. Hangi aktarıcılar aynı hesap, tünel veya bakım sürecine bağlı?
6. Hangi kayıp benzersiz bir bölgeyi, rolü ya da platformu ortadan kaldırır?

{{< post-figure src="images/posts/diversity-first/aroi-diversity-all-rounders.png" alt="relays.brokenbotnet.com'u on beş ülke, altı işletim sistemi ve on bir otonom sistemle birinci sıraya yerleştiren AROI Diversity All-Rounders tablosu" class="post-figure--wide" >}}
Temmuz 2026 ortasındaki [AROI anlık görüntüsü](https://web.archive.org/web/20260717142108/https://metrics.1aeo.com/misc/aroi-leaderboards.html#most_diverse), coğrafi, platform, ağ ve filo çeşitliliğinin toplamında Shinobi Relays'i ilk sıraya koyuyor. Sıralamalar değişir ama burada ölçülen boyutlar tek başına aktarıcı sayısından daha yararlı.
{{< /post-figure >}}

{{< post-figure src="images/posts/diversity-first/diversity-top-three-2026-12-18.png" alt="1AEO Diversity All-Rounders, 18 Aralık 2026. Shinobi Relays 16 ülke, 15 platform adı, 12 otonom sistem ve 17 herkese açık aktarıcıyla 100 üzerinden 88 puan alarak birinci." class="post-figure--terminal" >}}
18 Aralık 2026. [Tablonun tamamı]({{< relref path="posts/linux-bsd-sunos.md" lang="tr" >}}#how-the-fleet-has-changed), ilk üç puanın arkasındaki ağların ne kadar farklı olduğunu gösteriyor.
{{< /post-figure >}}

13-18 Aralık arasında [Tor platform adlarının]({{< relref path="posts/shinobi-utsusemi.md" lang="tr" >}}) sayısı ondan on beşe çıktı. Puanım 88'de kaldı. Cuma günü bir üst ağın bağlantısı kesilseydi pazar günü etkilenmiş olacak aynı aktarıcıları devre dışı bırakacaktı. Sıradaki ana makineyi ararken ilgilendiğim soru bu.

Tor'un işletmecilerden beklentileri ağ genelinde bir sınır daha getiriyor: tek bir işletmeci toplam çıkış kapasitesinin yüzde 20'sinden veya toplam konsensüs ağırlığının yüzde 10'undan fazlasını kontrol etmekten kaçınmalıdır.[^operator-expectations] Shinobi Relays bu eşiklerin çok altında, ama sağlayıcı ve platform yoğunlaşmasının yanı sıra işletmeci yoğunlaşmasının da önemli olduğunu hatırlatıyorlar.

## Çeşitlilik neyi kanıtlamaz?

- Farklı ülkeler, farklı üst ağ rotalarını garanti etmez.
- Farklı sağlayıcı markaları, farklı ana şirketleri veya kontrol düzlemlerini garanti etmez.
- Farklı otonom sistemler, ayrı faturalandırma, DNS, otomasyon veya izleme anlamına gelmez.
- Tek bir ele geçirilmiş erişim bilgisi bütün ana makineleri değiştirebiliyorsa farklı işletim sistemleri işe yaramaz.
- Daha alışılmadık konumlar istikrarsızlığı, yetersiz bant genişliğini veya kötü bakımı telafi etmez.

## Daha iyi soru

“Kaç aktarıcı ekleyebilirim?” diye sormak yerine “Hangi ortak bağımlılığı ortadan kaldırabilirim?” diye soruyorum.

Bazen cevap başka bir ülke. Bazen başka bir otonom sistem, yerel IPv6 sağlayıcısı, Linux dışı bir platform veya ayrı bir işletim süreci. Bazen çalışan aktarıcıların izleme ve yedeklerini iyileştirmek en doğru cevap.

Düğüm sayısını yayımlamaya hâlâ değer. Ancak puan olarak değil, envanter toplamı olarak görülmeli. Daha güçlü filo, bir sağlayıcı, rota, platform ya da yetki alanı arızalandığında kullanıcılara hizmet etmeye devam edebilen filodur.

## Kaynaklar

[^tor-diversity]: Tor Project, [“Technical Considerations: AS/Location Diversity and Choosing an Operating System”](https://web.archive.org/web/20260520034931/https://community.torproject.org/relay/technical-considerations/).
[^operator-expectations]: Tor Project, [“Expectations for Relay Operators”](https://web.archive.org/web/20260529215252/https://community.torproject.org/policies/relays/expectations-for-relay-operators/).

- Tor Project, [“Relay Search”](https://web.archive.org/web/20260707162626/https://metrics.torproject.org/rs.html)
- Tor Project, [“Onionoo Protocol”](https://web.archive.org/web/20260710132722/https://metrics.torproject.org/onionoo.html)
