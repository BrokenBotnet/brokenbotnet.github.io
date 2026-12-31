---
title: "Haiku, GNU/Hurd ve SerenityOS'ta Tor aktarıcıları çalıştırmak"
seo_title: "Haiku, GNU/Hurd ve SerenityOS'ta Tor aktarıcıları çalıştırmak"
date: 2026-12-13T15:15:00+09:00
lastmod: 2026-12-18T22:13:00+09:00
description: "Santiago, Meksiko ve São Paulo'daki üç Tor aktarıcısı. Takılı kalmış iş parçacığı borusunu nasıl izlediğim, Hurd testinden nasıl veri kurtardığım ve Midori'yi SerenityOS'a nasıl taşıdığım."
summary: "Haiku'da Tor yüzde 100'e ulaştı ve yanıt vermeyi kesti. Hurd'da SSH yanıt vermeyi kesti, Tor çalışmaya devam etti. Sonra SerenityOS'u denedim."
image: "images/posts/haiku-hurd-serenity/cover.jpg"
image_alt: "Haiku yaprağı, gnu ve SerenityOS Ladyball'u gösteren üç terminalin üzerinde soğan biçimli ayın önünden uçan kondor"
thumbnail: "images/posts/haiku-hurd-serenity/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "Haiku", "GNU/Hurd", "SerenityOS", "operations"]
toc: true
draft: false
---

İki terminalim açıktı. Haiku makinesinde Tor biraz önce `Bootstrapped 100% (done): Done` yazmıştı. Debian makinesinden hem IPv4 hem IPv6 üzerinden aktarıcıya bağlanabiliyordum. Ardından TLS el sıkışmasının gerçekleşmesini beklerken zaman aşımına uğruyordum.

Birkaç gün sonra GNU/Hurd'da tam tersi bir sorunla karşılaştım. Tor'un hâlâ çalışıp çalışmadığını görmek için SSH üzerinden yeniden giriş bile yapamıyordum. Tor ise testin tamamını bitirip sonuçları diske bırakmıştı.

{{< post-figure src="images/posts/haiku-hurd-serenity/cover.jpg" alt="Haiku yaprağı, gnu ve SerenityOS Ladyball'unu gösteren yamaçtaki üç terminalin üstünden uçan kondor" class="post-figure--wide" >}}
Santiago'da [Kondoru](https://metrics.1aeo.com/relay/CFF616271A0DD35972178EAADA4EEB7BAD46FB57/), Meksiko'da [Saboten](https://metrics.1aeo.com/relay/BE4BC9C6B08AA3124D1ABFA2B1DBE08755D8719B/), São Paulo'da [Midori](https://metrics.1aeo.com/relay/01DBD999270E5F730AF584BAA89E8328E0F3947F/). Sağda, Katalin Kult'un SerenityOS'a özgü yin-yang yorumu [Ladyball](https://man.serenityos.org/man1/Applications/About.html) var.
{{< /post-figure >}}

[Linux, BSD ailesi ve SunOS'ta Tor'u zaten çalıştırıyordum]({{< relref path="posts/linux-bsd-sunos.md" lang="tr" >}}). Altındaki ağ yığınını değiştirirsem nelerin bozulacağını görmek istedim.

## Haiku · ShinobiKondoru

[Kondoru][kondoru] adını And kondorundan alıyor. Bir süre onu **14, 45 ve 100** sayılarıyla daha iyi tanıdım.

Yüzde 14'te Tor bir aktarıcıyla el sıkışma görüşmesi yapıyordu. `fcntl` kullanarak engellemesiz modu açıkça ayarladım. Yüzde 45'te önbelleğe alınmış bir konsensüs vardı ama Tor'un istediği 9.551 mikro tanımlayıcıdan elimde tam olarak sıfır tane bulunuyordu. Libevent'in `poll` arka ucunu devre dışı bırakmak, yeni bir istemcinin başlangıç sürecini sonuna kadar tamamlamasını sağladı. Bu geçici çözümü derlemede bıraktım; diğer düzeltmelerden sonra hâlâ gerekli olup olmadığını söyleyemem.

Sonra yüzde 100 sorunu geldi. Uzak TLS istemcisi ClientHello göndermişti. Tor neden onu okumuyordu?

### Boş bir boru ve pozitif bir hata

`strace` içinde tekrar tekrar borudan 32 bayt okuma isteğini görüyordum. Her deneme “Operation would block” ile dönüyordu. Bu boruyu Tor'un iş parçacıkları ana iş parçacığını uyandırmak için kullanıyordu.

Gözümden kaçan ayrıntı işaretti. Haiku'nun bu derlemesinde `EAGAIN` zaten negatifti. `-errno` döndürmek onu pozitif bir sayıya çeviriyordu. Boruyu boşaltan döngü için pozitif sonuç birkaç bayt okumuş olmak demekti. Böylece boş boruyu bir daha boşaltmayı deniyordu.

Bu yoldaki hata yönetimini düzelttim. Sonraki çalışmada Tor on saniyede yüzde 100'e ulaştı. Üç saniye sonra iki ORPort öz sınaması da geçmişti. Debian makinesi iki adres ailesi üzerinden de TLS 1.3 bağlantısını tamamladı.

Tor'u Kondoru'da kaynaktan derledim. HaikuPorts kullanıyorsanız ClaireNET'ten [Ali](https://claire.shoryuken.me/), [POSIX errno düzeltmesini](https://github.com/haikuports/haikuports/pull/15111) gönderdi. İnceleyip birleştirdikleri için OscarL ve Begasus'a teşekkürler.

Haiku'nun yetki ayrımı sınırlı. Sağlayıcı tarafında varsayılan olarak reddeden güvenlik duvarı kullanıyor, yönetim erişimini güvendiğim bir makineyle sınırlıyor ve Tor'u ayrı bir hesap altında çalıştırıyorum. Dosya bütünlüğünü de kontrol edip şifreli yedekleri makinenin dışında tutuyorum. Bu aktarıcıyı hâlâ deneysel olarak görüyorum.

## GNU/Hurd · ShinobiSaboten

[Saboten][saboten] zaten FreeBSD aktarıcısıydı. VPS'i, her iki adresi ve parmak izini korumak istedim. Aynı makinede 512 MB belleğe sahip QEMU konuğunda tek kullanımlık bir kimlikle başladım. Konuğun bir benzetimli CPU'su vardı. Yük altındayken saatini eşzamanlı tutmak bile biraz uğraş gerektirdi.

Sakin bir test portu çalıştı. Aktarıcının her zamanki portunu açmak, Saboten'i nerede bulacaklarını zaten bilen tüm eşlerle uğraşmak demekti. Sonraki bir denemede FreeBSD'deki Tor'u durdurdum, özgün kimliği konuğa yükledim ve tanımlayıcı yayımını kapalı tuttum. Her iki herkese açık erişilebilirlik kontrolü de başarılı oldu. Sonra SSH kontrolleri zaman aşımına uğramaya başladı.

### Konuk sistem durduktan sonra sonucu okumak

Konuğu, her sağlık kontrolünü diske yazacak biçimde ayarlamıştım. Kurtarma FreeBSD'yi geri getirdikten sonra durmuş olan konuğun diskini onu tekrar başlatmadan okudum.

| Kaydedilen gözlem | Sonuç |
| --- | ---: |
| Tamamlanan sağlık kontrolleri | 21 |
| Konukta geçen süre | 916 saniye |
| Tor'un okuma sayacındaki artış | 20.165.364 bayt |
| Tor'un yazma sayacındaki artış | 16.448.801 bayt |

Son örnekte her iki sayaç da hâlâ artıyordu. Tor 15 dakikalık testini geçmişti. SSH görünüşe göre öğleden sonrasını izinli geçirmişti. Konuğu güvenilir şekilde yönetmenin ve düzgünce kapatmanın bir yoluna hâlâ ihtiyacım vardı.

[ClaireIS](https://metrics.1aeo.com/relay/1DFB48002708ED6C539D383B17FBCE5927C2BFC0/) Onionoo'da zaten `GNU` bildiriyordu. Bu yüzden [tor-relays listesinde Ali'ye](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/K37RGBC57CPLGGXRJDIZSXUGITTEFP4Y/) kurulumu sordum. Ayrıca akşamlarımı soket kodu okuyarak geçirmek için başka bir nedene ihtiyacım olduğunu belirttim. Ali de [dört yamayla](https://github.com/ClaireNET-relays/Hurd/) bu isteğimi yerine getirdi.

İkisi dikkatimi çekti. Biri pfinet'in 4.096 girişlik IPv4 yönlendirme önbelleği sınırını artırıyordu. Diğeri, eş bağlantıyı `accept()` çağrısından önce sıfırladığında döndürülen hatayı değiştiriyordu. `ENOTCONN` yüzünden Tor terk edilmiş tek bir bağlantı için dinleyiciyi kapatabiliyordu.

VirtIO çalışmaları Debian GNU/Hurd'u doğrudan VPS üzerinde deneyebileceğim anlamına geliyordu. Bu süreçte bir IPv6 hatasını neredeyse gözden kaçırıyordum. Laboratuvardaki statik bir komşu girdisi, çok noktaya yayınlı komşu keşfini devreye sokmadan trafiğin geçmesini sağlamıştı. Ağ sürücüsündeki çok noktaya yayın kaydını düzelttim ve testi boş komşu önbelleğiyle tekrarladım.

11 Aralık'ta Saboten GNU/Hurd'u diskten başlattı. Özgün anahtarları kontrol edip aktarıcıyı dışarıdan iki adres üzerinden de test ettim ve yayımı etkinleştirdim. Dört dizin otoritesi `Tor 0.4.9.18 on GNU` yazan yeni tanımlayıcıyı sundu. Kendi başına geri gelebildiğini kontrol etmek için yeniden başlattım.

## SerenityOS · ShinobiMidori

[Midori][midori] São Paulo'da DragonFlyBSD çalıştırıyordu. [Ali'nin aktarıcı ölçeğine ilişkin çalışmasını](https://github.com/ali-raheem/serenity/tree/91a4a542b30a3f753c7243583c393cfd2388316c) temel alıp taşınmayı yerelde prova ettim. Aynı tek CPU ve 1 GB RAM ile idare edip edemeyeceğimi öğrenmek istedim.

İlk erişemediğim şey ağ geçidiydi.

### Otuz ARP isteği

Arızayı yerel bir sanal makinede yeniden oluşturdum. Ağ alım callback'i kurulmadan önce çerçeveler gelebiliyordu. Bekleyen paket sayısındaki karşılık gelen artış olmadan kuyruğa giriyorlardı. Otuz ARP isteği saydım; IPv4 trafiği yoktu.

Sürücünün bu erken çerçeveleri ele alış biçimini değiştirip bekleyen istekleri temizledim. Sonraki yerel çalıştırmada ARP alışverişinden altı milisaniye sonra IPv4 trafiğini gördüm. DragonFly diskine dokunmadan VPS'te RAM üzerinden bir kez daha başlatmayı denemem için yeterliydi.

### Aktarımlar takılırken iki port da yanıt veriyordu

Özel bir Tor ağında Midori'nin kopyasını kurdum. Bir istemci onu IPv4 orta aktarıcısı olarak kullanıyordu. Başka bir istemci ilk atlama noktası olarak IPv6 üzerinden ulaşıyordu. İkisi de aynı 512 KiB dosyayı tekrar tekrar indirip SHA-256 değerini kontrol ediyordu.

IPv6 tarafı 328 aktarımdan sonra takıldı. İki dinleyici de sınamalara cevap veriyordu.

Gecikmeli ACK zamanlayıcısını 500 ms'den 20 ms'ye indirdim ve yığının segmentleri nasıl saydığını ayarladım. Yeniden çalıştırınca iki istemci sırasıyla 563 ve 545 aktarımı tamamladı. Özel ağ üzerinde yaklaşık beş dakikada 554 MiB doğrulanmış veri. Bu rakamları herkese açık bant genişliği tahmini olarak kullanmazdım.

### Canlı imajdan diske

Canlı imajı VPS'ten çıkarıp DragonFly'ın hâlâ özgün parmak izini döndürdüğünü kontrol ettim. Ardından disk derlemesi RAM testlerinde hiç görmediğim bir açılış çökmesini ortaya çıkardı. Çekirdek açılışı sırasında önyükleme modunu daha erken önbelleğe almak sorunu düzeltti. Tek kullanımlık kimlikle iki disk açılışı prova ettim.

Asıl geçiş için anlık görüntüm ve şifreli bir yedeğim vardı. Aktarıcı anahtarlarını ISO'nun dışında tuttum. Eski hizmet durmuşken kuruluma başlamadan önce kimliği yedekle karşılaştırdım. Midori artık ISO çıkarılmış hâlde SerenityOS'u diskten başlatıyor. SystemServer Tor'u kendi hesabıyla başlatıyor.

{{< post-figure src="images/posts/haiku-hurd-serenity/midori-bootstrap.jpg" alt="Midori'nin SerenityOS konsolu, iki ORPort erişilebilirlik kontrolünü ve Tor başlangıç sürecinin yüzde 100'e ulaşmasını gösteriyor." class="post-figure--terminal" >}}
13 Aralık 2026, UTC. Her iki ORPort öz sınaması 04:15:53'te başarılı oldu. Tor başlangıç sürecini 04:16:10'da tamamladı.
{{< /post-figure >}}

Dışarıdan bağlantı kurup Tor'un iki adreste de döndürdüğü kimlik sertifikasını kontrol ettim. İkisi de DragonFly'da kaydettiğim parmak iziyle eşleşti. tor26 ve gabelmoo adlı iki dizin otoritesi aynı imzalı [sunucu tanımlayıcısını](https://spec.torproject.org/dir-spec/server-descriptor-format.html) sundu. Platform satırında `Tor 0.4.9.18 on SerenityOS` yazıyordu.

### Başlangıç sürecinden sonra neler oldu?

04:00 UTC konsensüsü hâlâ Midori'nin DragonFlyBSD tanımlayıcısını gösteriyordu. tor26 ve gabelmoo üzerinden yine kontrol ettim. 06:00 konsensüsünün iki kopyasında da Midori'nin parmak izi yer almıyordu.

[1AEO işletmeci sayfası](https://web.archive.org/web/20261213062956/https://metrics.1aeo.com/relays.brokenbotnet.com/) Midori'yi 06:15 UTC güncellemesinde **SerenityOS** altında **UP** gösterdi. 06:43'te iki adresi tekrar denedim. TCP ikisine de yaklaşık 400 ms'de bağlandı. TLS'ye otuz saniye tanıdım ama ikisinde de el sıkışma olmadı.

Midori daha sonra yeniden konsensüste göründü. Kondoru'dan sonra zaman aşımı bana tanıdık geldi ama ikisinin sebebi aynı mıydı bilmiyorum.

## On işletim sistemi

Saboten ve Midori her iki geçişte de parmak izini korudu. [Kaimon](https://metrics.1aeo.com/relay/0EEE0B1EED5E35E1E3F2575CD0AFF160925FA63F/) hâlâ FreeBSD, [Okami](https://metrics.1aeo.com/relay/38FF19F5014E110F196D4AEB81189B375EDA4530/) hâlâ DragonFlyBSD çalıştırıyor. Böylece filo aynı makinelerle sekiz işletim sisteminden ona çıktı.

{{< post-figure src="images/posts/haiku-hurd-serenity/os-polyglots-top-three-2026-12-13.png" alt="1AEO OS Polyglots'ta birincilik, on işletim sistemi ve dokuz Linux dışı aktarıcı" class="post-figure--terminal" >}}
[1AEO](https://web.archive.org/web/20261213062826/https://metrics.1aeo.com/misc/aroi-leaderboards#platform_breadth) 13 Aralık 2026'da bana *Polyglot Legend* dedi. Tor'u yeniden başlatmadan önce hâlâ notlarıma bakıyorum.
{{< /post-figure >}}

{{< post-figure src="images/posts/haiku-hurd-serenity/diversity-top-three-2026-12-13.png" alt="Diversity All-Rounders birinciliği, 100 üzerinden 88 puan ve Diversity Legend unvanı" class="post-figure--terminal" >}}
[13 Aralık 2026'da](https://web.archive.org/web/20261213062956/https://metrics.1aeo.com/relays.brokenbotnet.com/) 1AEO, 16 ülke ve 12 otonom sisteme yayılmış 17 herkese açık aktarıcı saydı. [18 Aralık tablolarını Temmuz sıralamalarının yanında]({{< relref path="posts/linux-bsd-sunos.md" lang="tr" >}}#how-the-fleet-has-changed) tuttum.
{{< /post-figure >}}

{{< post-figure src="images/posts/haiku-hurd-serenity/non-linux-top-three-2026-12-18.png" alt="1AEO Non-Linux Powerhouses, 18 Aralık 2026. Shinobi Relays Linux dışı olarak sınıflandırılmış 14 aktarıcıyla üçüncü sırada." class="post-figure--terminal" >}}
Beş gün sonra 1AEO bizi Non-Linux Powerhouses sıralamasında üçüncü gösterdi. Kaede'nin ağustos böceğine kavuştuğu yazıda [sayının neden dokuzdan on dörde çıktığını]({{< relref path="posts/shinobi-utsusemi.md" lang="tr" >}}#where-the-cicada-turned-up-next) anlattım.
{{< /post-figure >}}

Bir sonraki aktarıcıyı taşırken kullanmak için o 512 KiB'lık dosyayı saklıyorum. Yalnızca portları kontrol etmekle yetinseydim IPv6'daki takılmayı hiç fark etmezdim.

Bu notlar bir aktarıcı çalıştırmanıza yardımcı olduysa neler denediğinizi duymak isterim. [Bağışlar]({{< relref path="donate.md" lang="tr" >}}) her zaman memnuniyetle karşılanır ve bu aktarıcıları çevrimiçi tutan sunucu ile bant genişliği giderlerine harcanır.

[kondoru]: https://metrics.1aeo.com/relay/CFF616271A0DD35972178EAADA4EEB7BAD46FB57/
[saboten]: https://metrics.1aeo.com/relay/BE4BC9C6B08AA3124D1ABFA2B1DBE08755D8719B/
[midori]: https://metrics.1aeo.com/relay/01DBD999270E5F730AF584BAA89E8328E0F3947F/
