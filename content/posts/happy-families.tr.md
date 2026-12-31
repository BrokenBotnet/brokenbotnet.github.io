---
title: "MyFamily'den Happy Families'e geçiş"
seo_title: "Tor aktarıcılarını MyFamily'den Happy Families'e taşıma"
date: 2026-03-02
lastmod: 2026-10-30
description: "Tor'un anahtar temelli Happy Families tasarımı kırılgan parmak izi listelerinin yerini nasıl alıyor ve aile bütünlüğü bozulmadan nasıl geçiş yapılır?"
summary: "MyFamily, her aktarıcının gittikçe büyüyen aynı parmak izi listesini tekrar etmesini gerektiriyordu. Happy Families bu kayıt işlerini ortak bir kriptografik aile kimliğiyle değiştiriyor."
image: "images/posts/happy-families/cover.jpg"
image_alt: "Mor soğan saplı pirinç bir anahtarın çevresinde toplanan üç kurmalı bilgisayar"
thumbnail: "images/posts/happy-families/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "happy-families", "operations", "cryptography"]
toc: true
draft: false
---

{{< release-update page="posts/v2.2.1" label="Tor Guard Relay v2.2.1 yayımlandı" >}}Tor 0.4.9.15+ ile birlikte. Güncelleme kontrolleri aktarıcı, aile ve taşıma kimliğini kapsıyor. Çevrimdışı ana anahtarları hâlâ veri dizini ve yapılandırmadan ayrı olarak yedekliyorum.{{< /release-update >}}

Tek bir Tor aktarıcısı çalıştırmak aile üst verisi gerektirmez. Bir işletmecinin birden fazla aktarıcı çalıştırması ise gerektirir.

Tor istemcileri tek bir devrede birden çok konum için aynı işletmecinin kontrol ettiği aktarıcıları seçmekten kaçınmalıdır. Aile bildirimleri, ağın bu kararı verebilmesi için gereken bilgiyi sağlar.

İşletmeciler yıllarca bu ilişkiyi `MyFamily` ile belirtti. Her aktarıcı aynı aileye ait diğer aktarıcıların parmak izlerini listeledi. Çalışıyordu ama filo büyüdükçe işletim maliyeti arttı.

{{< post-figure src="images/posts/happy-families/cover.jpg" alt="Mor soğan saplı pirinç bir anahtarın çevresinde toplanan üç kurmalı bilgisayar" class="post-figure--wide" >}}
Happy Families, parmak izlerini tekrar tekrar listeleme işini ortak ve kriptografik olarak doğrulanabilir bir aile kimliğiyle değiştiriyor.
{{< /post-figure >}}

## MyFamily neden kırılgan hâle geldi?

Bir aktarıcı eklemek, diğerlerinin tamamını güncellemek anlamına geliyordu. Birini kaldırırken aynı işi tekrar yapmak gerekiyordu. Eksik bir parmak izi ya da eski bir yapılandırma, ailenin yalnızca kısmen bildirilmesine yol açabiliyordu.

Ölçekleme sorunu dizin verilerini de etkiliyordu. Tor'un 321 numaralı teklifi, parmak izi listelerinin ikinci dereceden büyüdüğünü ve aktarıcı tanımlayıcılarının önemli bir bölümünü kapladığını anlatıyor.[^proposal-321]

İşletim bakımından sorun daha basit. Aile, aynı kalması gereken bir listenin birçok kopyası değil, tek bir kimlik olmalı.

## Happy Families neyi değiştiriyor?

Happy Families kriptografik bir aile anahtarı getiriyor. Katılan her aktarıcı bu aile kimliğini kullanarak üyeliğini kanıtlıyor; yapılandırma ise anahtardan türetilmiş bir `FamilyId` içeriyor.

İşletmecilerin Tor 0.4.9.2-alpha veya sonrasına ihtiyacı var. Oluşturulan `FamilyId`, büyük harfli bir base32 parmak izi değil, base64 biçiminde. Küçük harfler ve `/` gibi karakterler değerin geçerli parçaları olabilir.[^family-id-guide]

İlişki artık “listeye yazmayı hatırladığım parmak izleri bunlar” anlamına gelmiyor. Bunun yerine “bu aktarıcı söz konusu aileye ait anahtar malzemesine sahip ve doğrulanabilir bir sertifika yayımlıyor” anlamına geliyor.

Parmak izlerini elle kaydetme işinin çoğu ortadan kalkıyor ama doğru biçimde korunması gereken yeni bir gizli bilgi ortaya çıkıyor.

## Aile anahtarını kimlik malzemesi gibi koruyun

`.secret_family_key` dosyasının yeri aktarıcı kimliği yedeklerinin yanı. Herkese açık bir depo ya da sıradan bir yapılandırma yönetimi değişkeni değil.

Katılan her aktarıcıya aynı aile anahtarı ve eşleşen `FamilyId` gerekiyor. Anahtarın kaybı yeni bir aile kimliği oluşturup filo çapında değişimi koordine etmek demek. Anahtar sızarsa başka bir sorun doğar: anahtarı elinde bulunduran birisi, aileye üye olduğunu iddia edebilir.

Benim kurallarım şöyle:

1. Anahtarı bir kez oluştur.
2. Çevrimdışı bir yedeğini tut.
3. Korumalı bir kanaldan aktar.
4. Kısıtlı sahiplik ve izinlerle sakla.
5. Hangi aktarıcıların anahtarı aldığını kaydet.
6. Dağıtımdan sonra yayımlanan aile durumunu doğrula.

## tor-guard-relay içinde anahtar oluşturmak

Konteyner, Tor'un anahtar oluşturma komutunu kullanan `gen-family` yardımcı aracını içeriyor.

```sh
docker exec tor-relay gen-family MyRelays
```

Araç `FamilyId` satırını ve oluşturulan anahtarın yolunu yazdırıyor. Kalıcı anahtar Tor veri dizini altında duruyor:

```text
/var/lib/tor/keys/MyRelays.secret_family_key
```

Başka bir aktarıcıya dağıtmak için anahtarı korumalı bir geçici dizine çıkarıp güvenli bir aktarım kanalı kullanın.

```sh
umask 077
family_transfer_dir=$(mktemp -d)
docker cp tor-relay:/var/lib/tor/keys/MyRelays.secret_family_key "$family_transfer_dir/MyRelays.secret_family_key"
chmod 600 "$family_transfer_dir/MyRelays.secret_family_key"
```

Hedef aktarıcının anahtarı kendi kalıcı Tor veri biriminin içinde olmalı. Dosya sahipliği konteynerdeki Tor kullanıcısıyla eşleşmeli.

Bu aktarım kopyası şifreli bir yedek değil, açık metin anahtar malzemesidir. Aktarımı doğruladıktan sonra geçici kopyayı kaldırın. Kurtarma için [v2.2.0 yazısındaki](/2026/10/10/v2.2.0/#encrypted-recovery-belongs-beside-deployment) şifreli oluşturma, doğrulama ve geri yükleme prosedürünün tamamını uygulayın ve arşivin şifresini çözecek kimliği ayrı tutun. Yalnızca ortak aile anahtarını dağıtmak için başka bir aktarıcının tüm kimliğini geri yüklemeyin.

`gen-family --show` yereldeki anahtar dosyalarını ve yapılandırılmış `FamilyId` değerini gösterir. Bir inceleme aracıdır; elle girilmiş bir değerin gösterilen gizli anahtardan türetildiğine dair bağımsız bir kriptografik kanıt değildir.

## Aşamalı geçiş

Bütün filoyu bir anda değiştirmektense aşamalı geçişi tercih ediyorum.

### 1. Mevcut ailenin envanterini çıkarın

Herkese açık her aktarıcının parmak izini kaydedin ve güncel `MyFamily` bildirimlerinin uyuştuğunu doğrulayın. Geçiş sırasında zaten bozuk olan bir aile yapılandırması korunmamalı.

### 2. Kimlikleri ve yapılandırmayı yedekleyin

Her aktarıcının kimlik anahtarlarını, etkin `torrc` dosyasını ve yeni oluşturulmuş aile anahtarını yedekleyin. Bir şeyi değiştirmeden önce arşivlerde beklenen dosyaların bulunduğunu test edin.

### 3. Aile anahtarını dağıtın

Katılan her aktarıcıya aynı anahtarı doğru yol, sahip, grup ve dosya kipinde yerleştirin. Özellikle Linux, BSD ve SunOS ana makinelerde dosya sistemi gelenekleri konteyner dışında farklılık gösterir.

### 4. FamilyId'yi ekleyin

Oluşturulan satırı olduğu gibi katılan her aktarıcıya ekleyin.

```torrc
FamilyId <generated-family-id>
```

Anahtarın dosya adı ve `FamilyId` aynı aileyi tanımlamalı.

### 5. Geçiş boyunca MyFamily'yi koruyun

tor-guard-relay, bağlı bir `torrc` içinde her iki bildirimi tutabiliyor veya bunları `TOR_FAMILY_ID` ve `TOR_MY_FAMILY` üzerinden oluşturabiliyor. `TOR_FAMILY_ID`, Tor'un 43 karakterlik, dolgusuz base64 değerini olduğu gibi kabul eder. Eski bildirimi erkenden kaldırmak, Tor Project tarafından önerilen süre boyunca ikisini birden taşımaktan daha az yararlı.

### 6. Devam etmeden önce doğrulayın

Bir aktarıcıyı yeniden başlatıp günlüklerini ve yerel durumu inceleyin:

```sh
docker exec tor-relay gen-family --show
docker exec tor-relay status
```

Sonraki aktarıcıya geçmeden önce ağın ne yayımladığını kontrol edin. Sunucu tanımlayıcısı `family-cert` içermeli; Onionoo ya da mikro tanımlayıcı verileri beklenen `family_ids` alanını göstermeli. Başarılı bir süreç yeniden başlatması, aile sertifikasının ağa doğru biçimde ulaştığının kanıtı değildir.

### 7. Aileyi bölmeden anahtarları yenileyin

Aile anahtarını değiştirmek de aşamalı bir işlem:

1. Yeni anahtarı oluşturun.
2. Katılan her aktarıcıda yeni `FamilyId` satırını eskinin yanına ekleyin.
3. Tanımlayıcıların ve dizin verilerinin yayılması için birkaç gün bekleyin.
4. İki kimliğin de tüm filoda beklendiği gibi göründüğünü doğrulayın.
5. Eskisini yalnızca yayılma ve doğrulama tamamlandıktan sonra kaldırın.

Bu örtüşme sırasında birden fazla `FamilyId` satırı olması kasıtlıdır. Eski kimliği bir anda her yerde değiştirmek, aktarıcıların aile üyeliği konusunda ayrışacağı önlenebilir bir dönem yaratır.[^family-id-guide]

## Hazırlıklı olunması gereken arıza durumları

- **Bir aktarıcıda farklı anahtar:** `FamilyId` geçerli göründüğü hâlde aktarıcı başka bir kriptografik aileye ait olabilir.
- **Yanlış dosya sahipliği:** Anahtar beklenen yolda olsa bile Tor okuyamaz.
- **Geçici bir konteyner yolu:** Anahtar kalıcı birimde saklanmadığı için konteyner değiştirilince kaybolur.
- **Zorla üzerine yazma:** Aile anahtarını değiştirmek tüm aktarıcılara yeniden dağıtımın koordine edilmesini gerektirir.
- **Kısmi dağıtım:** Geçici olarak filo yalnızca eski bildirimleri kullanan üyelerle Happy Family üyelerinden oluşur; bu nedenle dikkatli doğrulama önemlidir.
- **Doğrulanmamış yerel görüntü:** `gen-family --show` diskte ne olduğunu doğrulayabilir ama yayımlanan her sertifikanın onunla eşleştiğini kanıtlamaz.

## Daha kısa bir yapılandırmadan fazlası

Asıl yarar `FamilyId` değerinin bir parmak izi listesinden daha kısa olması değil. Aile üyeliğini, işletmecinin tekrarlanan kayıt tutma işinden doğrulanabilir bir kimliğe dönüştürmesi.

Bu, tanımlayıcıların büyümesini azaltıyor ve bir tür yapılandırma sapmasını ortadan kaldırıyor. Aynı zamanda anahtarların nasıl korunduğunu daha önemli kılıyor. Happy Families'i sürdürmek, ancak aile anahtarı birbirine bağladığı aktarıcı kimlikleri kadar özenle korunursa kolaylaşıyor.

## Kaynaklar

[^proposal-321]: Tor Project, [“Proposal 321: Better Performance and Usability for the MyFamily Option”](https://web.archive.org/web/20260623145223/https://spec.torproject.org/proposals/321-happy-families.html).
[^family-id-guide]: Tor Project, [“Relay Family IDs”](https://web.archive.org/web/20260515152914/https://community.torproject.org/relay/setup/post-install/family-ids/).
