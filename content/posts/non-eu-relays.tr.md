---
title: "On beş farklı konumda Tor işletmek bana neler öğretti?"
seo_title: "On beş farklı konumda Tor aktarıcısı işletmekten alınan dersler"
date: 2026-07-17
lastmod: 2026-07-17
description: "Coğrafi ve teknik açıdan çeşitlendirilmiş bir Tor aktarıcı filosu kurup sürdürürken edindiğim işletim dersleri."
summary: "Daha büyük bir aktarıcı filosu yalnızca bant genişliğini artırmaz. Sağlayıcıları, arıza biçimlerini, güncelleme yollarını ve her kimliği ve yapılandırmayı doğru tutma sorumluluğunu da çoğaltır."
image: "images/posts/non-eu-relays/cover.jpg"
image_alt: "Hareketli bir limana bakan, üzerine ışıklar serpiştirilmiş pirinç küre ve pusula"
thumbnail: "images/posts/non-eu-relays/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "operations", "infrastructure", "privacy"]
toc: true
draft: false
---

İlk Tor aktarıcısı bana bir sunucu gibi gelmişti. Konumlara, sağlayıcılara, ağlara ve işletim sistemlerine dağılmış bir filo ise daha çok yaşayan bir sistem gibi geliyor.

Shinobi Relays şu anda {{< project-stat key="nodes" >}} aktarıcı ve köprüyü belgeliyor: {{< project-stat key="public-relays" >}} herkese açık aktarıcı ve {{< project-stat key="bridges" >}} köprü; {{< project-stat key="countries" >}} konum, {{< project-stat key="autonomous-systems" >}} otonom sistem ve {{< project-stat key="platforms" >}} platform ailesine dağılmış durumda. Bu sayılar tek bir canlı ağ ölçümünü değil, envanterimi anlatıyor. Gerçek işletim alanı bunların arkasındaki her bir güvenlik duvarı, paket kaynağı, hizmet yöneticisi, dosya sistemi düzeni, IPv6 rotası, kimlik anahtarı, sağlayıcı politikası ve kurtarma prosedürü.

Bu dağılım şu anda Avrupa Birliği dışındaki 15 konumu kapsıyor: Japonya, Güney Kore, Singapur, Malezya, Endonezya, Vietnam, Hong Kong, Avustralya, Rusya, Türkiye, Güney Afrika, Kanada, ABD, Meksika ve Brezilya.

<p class="relay-location-flags" aria-hidden="true">🇯🇵 <span>•</span> 🇰🇷 <span>•</span> 🇸🇬 <span>•</span> 🇲🇾 <span>•</span> 🇮🇩 <span>•</span> 🇻🇳 <span>•</span> 🇭🇰 <span>•</span> 🇦🇺 <span>•</span> 🇷🇺 <span>•</span> 🇹🇷 <span>•</span> 🇿🇦 <span>•</span> 🇨🇦 <span>•</span> 🇺🇸 <span>•</span> 🇲🇽 <span>•</span> 🇧🇷</p>

Bu kadar geniş bir altyapıyı işletmek Tor altyapısına bakışımı değiştirdi.

{{< post-figure src="images/posts/non-eu-relays/cover.jpg" alt="Hareketli bir limana bakan, üzerine ışıklar serpiştirilmiş pirinç küre ve pusula" class="post-figure--wide" >}}
Coğrafya, ağlar, platformlar ve işletim bağımlılıkları tek bir arıza alanında birleşmediğinde bir aktarıcı filosu daha dayanıklı hâle geliyor.
{{< /post-figure >}}

## Envanter ağın gerçeği değildir

Envanterim işletmek istediğim şeyleri anlatıyor. Aktarıcının adı, rolü, adresi, sağlayıcısı, ülkesi, işletim sistemi ve aile üyeliği kayıtlı. Bakım için gerekli ama Tor ağının şu anda ne gördüğünü kanıtlamıyor.

Gözlemlenen durum ağdan geliyor. Herkese açık bir aktarıcı doğru yapılandırılmış olsa da çevrimdışı, erişilemez, konsensüs dışında ya da bir bayrak kazanmayı bekliyor olabilir. Giriş adayı olarak yapılandırılmış bir aktarıcıya dizin otoriteleri Guard bayrağını vermedikçe Guard sayılmaz. Köprüler kasıtlı olarak herkese açık konsensüste yer almadığından görünürlük modelleri yine farklı.

Shinobi Relays'in yapılandırılmış rolleri Onionoo durumundan ayırmasının nedeni bu. Pano, işletmecinin niyetini canlı ağ hakkında verilmiş bir hükme dönüştürmemeli.

## Neden Avrupa'nın dışına bakıyorum?

Avrupa'nın yerleşik barındırma pazarlarının dışına bakmak ağın coğrafi ve hukuki dağılımını genişletebilir, ama ancak yeni konum anlamlı bir bağımlılığı da değiştiriyorsa.

Coğrafi etiket tek başına arıza alanı değildir. Farklı yerlerde birkaç aktarıcı aynı otonom sistemi, üst ağı, sağlayıcı hesabını ya da otomasyon kimlik bilgilerini paylaşabilir. Kendi envanterimdeki {{< project-stat key="countries" >}} konum ile {{< project-stat key="autonomous-systems" >}} otonom sistem arasındaki fark iyi bir hatırlatma. Harita, arkasındaki yönlendirme ve yönetimden daha dağınık görünebilir.

Bu yüzden Avrupa dışına dağıtımı çeşitliliğin kanıtı değil, bir başlangıç sorusu olarak ele alıyorum. Önemli sorular şu: Aktarıcı yeni bir ağ ekliyor mu, rolü kabul eden bir sağlayıcıda mı, bakımı yapılabilir bir platformda mı, güvenilir rotalara ve gerçek anlamda işletebileceğim bir kurtarma yoluna sahip mi?

<div class="post-figure-pair post-figure-pair--equal">
{{< post-figure src="images/posts/non-eu-relays/aroi-frontier-builders.png" alt="Az temsil edilen ülkelerde aktarıcı işletmede relays.brokenbotnet.com'u üçüncü sıraya koyan AROI Frontier Builders tablosu" >}}
Temmuz 2026 tarihli [AROI anlık görüntüsü](https://web.archive.org/web/20260717142108/https://metrics.1aeo.com/misc/aroi-leaderboards.html#frontier_builders), Shinobi Relays'i az temsil edilen ülkelerdeki çeşitlilik açısından üçüncü sıraya koyuyor. Sıralama belirli bir anı yansıtıyor ve herkese açık ağla birlikte değişebilir.
{{< /post-figure >}}
{{< post-figure src="images/posts/non-eu-relays/aroi-jurisdiction-globetrotters.png" alt="Avrupa Birliği dışındaki on beş ülkede aktarıcı işleten relays.brokenbotnet.com'u ikinci sıraya koyan AROI Jurisdiction Globetrotters tablosu" >}}
Aynı görüntü, bu yazıda belgelenen on beş konumu yansıtarak Shinobi Relays'i AB dışındaki yetki alanı çeşitliliğinde ikinci sıraya koyuyor.
{{< /post-figure >}}
</div>

## Ayakta kalması gereken şey kimlik

Arızalanan konteyner değiştirilebilir. Arızalanan sunucu yeniden kurulabilir. Kurtarma mümkünse aktarıcı kimliği her ikisinden de sağ çıkmalı.

Önemli durum imaj veya paket kurulumu değil. Aktarıcının kimliğini ve bir aileye aitse aile anahtarını içeren veri dizini. Bu durumun kaybı yeni bir parmak izi ve ilk görülme tarihi ortaya çıkarır. Yerine gelen aktarıcı öncekinin istikrar geçmişini de kaybeder; geçerli olduğu yerlerde Guard veya HSDir gibi bayraklara yeniden uygun hâle gelmek için zaman gerekir.

Yedeklerimde şu önceliklere yer veriyorum:

1. Aktarıcı kimlik anahtarları.
2. Happy Family anahtarları.
3. Etkin `torrc` ve kaynağı.
4. Sağlayıcı, adresleme, güvenlik duvarı ve kurtarma notları.
5. Kurtarılan aktarıcıyı farklı bir aktarıcıdan ayırt etmek için gereken izleme bağlamı.

Hiç geri yüklenmemiş bir yedek henüz bir varsayımdır. Geri yüklenen anahtarların konumu ve sahipliği de arşivin kendisi kadar önemli.

## Her makineyi değil, sonucu standartlaştırın

Linux, BSD ailesi ve SunOS aynı hizmet yöneticisini, yetki modelini, paket düzenini veya dosya sistemi geleneklerini paylaşmıyor. Paylaşıyorlarmış gibi davranmak kırılgan talimatlara yol açar.

Her yerde aynı komutlar yerine şu kararlı işletim sonuçları daha yararlı:

- Tor, özel ve yetkisiz bir hesap altında çalışıyor.
- Veri dizini kalıcı ve sahipliği doğru.
- Yapılandırma yeniden başlatmadan önce doğrulanıyor.
- Gerekli portlara erişilebiliyor.
- Zaman eşitleme çalışıyor.
- Günlükler kullanıcı etkinliğini açığa çıkarmadan yararlı kalıyor.
- Kimlik ve aile malzemesinin yedeği var.

Debian'da `systemd` ve `/var/lib/tor` kullanılıyor olabilir. OpenBSD'de `rcctl` ve `/var/tor` kullanılıyor. NetBSD kimlik anahtarlarını `/var/chroot/tor/keys` içine yerleştirebilir. OmniOS, SMF kullanıyor ve arızayı `maintenance` durumundaki bir hizmet olarak gösterebiliyor. Amaç aynı kalıyor; işletim kılavuzu işletim sisteminin özelliklerine uyuyor.

## IPv6 da bir işletim bağımlılığı

Mevcut bütün Shinobi aktarıcı kayıtları IPv6 için yapılandırılmış durumda. Bu, her rotaya her an dışarıdan erişilebildiği iddiasıyla aynı şey değil. Herkese açık aktarıcılar Onionoo ve dış sınamalarla kontrol edilebilir; köprüler adreslerini açığa çıkarmayan özel izleme gerektirir.

Sağlayıcının yerel IPv6'sı ile tünelli IPv6 farklı biçimde arızalanır. Rota başlangıçta çalışabilir ama yeniden başlatma sonrasında kaybolabilir. Tünel arayüzü hazır olmadan önce mevcut olabilir. Sağlayıcı bir önek tahsis edebilir ama belirli bir ağ geçidi kullanılması gerekebilir. Hizmet, beklediği adres gelmeden önce başlayabilir.

Kalıcı bir testin sorusu yalnızca “bu adres şimdi yanıt veriyor mu?” değil:

- Adres yeniden başlatmadan sonra geri geliyor mu?
- Tor ağ hazır olduktan sonra mı başlıyor?
- İki adres ailesi üzerinden de ORPort'a dışarıdan ulaşılabiliyor mu?
- Yayımlanan tanımlayıcı amaçlanan adresi içeriyor mu?
- Yapılandırma, ana makinenin aslında sahip olamayacağı bir adrese bağlanmaktan kaçınabiliyor mu?

Arızalar filo genelinde aynı değildi. Bazı ana makinelerde tünelin ve rotanın kalıcı olarak geri getirilmesi gerekiyordu. NetBSD'de yedeklerin chroot içindeki kimlik anahtarlarını da kapsaması gerekiyordu. OmniOS'ta arızalar systemd birimiyle değil, SMF'nin `maintenance` durumu üzerinden ortaya çıkıyordu. Debian ana makineleri, Tor'un ana makine veya konteynerden yönetildiği sistemlere ayrılıyordu ve yükseltme sorumluları farklıydı. Bunlar çeşitliliğin işletim maliyeti ve tek bir kopya kılavuzun her ana makineyi güvenle kapsayamamasının sebebi.

## İzlemenin bir sorumlusu olmalı

Sağlık verisi kanıttır, çözüm değil. Bir uyarı ancak harekete geçebilecek kişiye veya sisteme ulaşıyorsa yararlı.

Her aktarıcı için asgari olarak dört durumu ayırt etmek istiyorum:

1. Hizmet süreci çalışıyor.
2. Yapılandırma geçerliliğini koruyor.
3. Tor başlangıç sürecini tamamladı ve ORPort'una erişilebiliyor.
4. Ağ herkese açık aktarıcıyı beklendiği gibi görmeye devam ediyor.

Bunlar farklı arıza alanları. Konteyneri yeniden başlatmak süresi dolmuş sağlayıcı hesabını, kayıp rotayı, engellenmiş portu ya da hatalı aile üst verisini düzeltemez.

Üçüncü durum için iki kanıt kaynağı da gerekiyor. Tor'un yerel günlüğü ORPort öz sınamasını bildirebilir; dış sınama ise herkese açık yolu test eder. Sonuçlardan biri sessizce diğerinin yerine kullanılmamalı.

## Çeşitlilik işi artırır, ortak riski azaltır

Başka bir ülke veya işletim sistemi kullanmak kendiliğinden yararlı değil. Yeni aktarıcı anlamlı bir ortak bağımlılığı azaltmalı. Farklı marka yine aynı ağı satıyor olabilir. Farklı ülke yine aynı üst ağa çıkıyor olabilir. Kimsenin anlamadığı ikinci bir işletim sistemi bakım riski getirebilir.

Tor Project coğrafi çeşitliliği ve otonom sistem çeşitliliğini teşvik ediyor çünkü yoğunlaşma ağı daha dayanıksız kılıyor.[^technical-considerations] İşletmecilerden beklentileri, kullanıcıları güvenli tutmayı, çalışan bir iletişim adresi bulundurmayı, orantısız kontrolden kaçınmayı ve aktarıcı işletimini şeffaf bir kamusal sorumluluk olarak görmeyi de vurguluyor.[^operator-expectations]

Edindiğim ders her çeşitlilik istatistiğini azamiye çıkarmak değil. Hangi arızaların ortak olduğunu anlamak ve kapasiteyi o riski gerçekten değiştiren yerde artırmak.

Herkese açık anlık görüntü parmak izlerini, bayrakları, otonom sistemleri, gözlemlenen çalışma sürelerini ve ölçülen bant genişliğini doğrulayabilir. Özel köprü erişilebilirliğini, geri yükleme testlerini, sağlayıcı hesaplarının ayrılığını veya farklı markalı iki hizmetin idari kontrol düzlemini paylaşıp paylaşmadığını doğrulayamaz.

## Yeni filo işletmecisine ne söylerdim?

Tek bir aktarıcıyla başlayın ve iyi belgeleyin. Relay Search'te nasıl göründüğünü, bayrakların ne kadar zaman aldığını, güncellemelerin nasıl davrandığını, kimliğin nerede olduğunu ve sağlayıcınızın kötüye kullanım raporlarına nasıl karşılık verdiğini öğrenin. İkinciyi ancak ilkinin güvendiğiniz bir kurtarma yolu varsa ekleyin.

Otomasyon kanıtları koruduğunda değer kazanır. Nelerin değiştiğini göstermeli, sonucu doğrulamalı ve bir insanın arızayı anlayabilmesi için yeterince bağlam bırakmalı. Amaç başıboş çok sayıda sunucu değil. Dikkatsizliğe düşmeden yararlı kalabilen bir altyapı.

On beş konumda işletim bana şunu öğretti: ölçek panoda yazan sayı değil. Ölçek, birbirinden bağımsız olarak yerine getirmeye devam edebileceğiniz sözlerin sayısı.

## Kaynaklar

[^technical-considerations]: Tor Project, [“Technical Considerations”](https://web.archive.org/web/20260520034931/https://community.torproject.org/relay/technical-considerations/).
[^operator-expectations]: Tor Project, [“Expectations for Relay Operators”](https://web.archive.org/web/20260529215252/https://community.torproject.org/policies/relays/expectations-for-relay-operators/).
