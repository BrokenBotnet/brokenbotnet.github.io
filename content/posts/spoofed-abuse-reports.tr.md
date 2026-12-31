---
title: "Üç kez askıya alınan hizmet, iki kez yeniden kurulan sistem ve o sırada çalışmayan bir Tor aktarıcısı"
seo_title: "ShinobiKuma ve TCP 22 numaralı porta ilişkin kötüye kullanım raporları"
date: 2026-12-29T23:15:00+09:00
lastmod: 2026-12-31T02:07:10+09:00
description: "Rusya'daki çıkış olmayan Tor aktarıcım, Tor'u durdurduktan neredeyse üç saat sonra 22 numaralı portu taramakla suçlandı. Paketler ve JustHost'un ağ kayıtları ne gösteriyordu?"
summary: "Elimde bir paket kaydı, sistemi yeni baştan kurulmuş bir VPS ve bir kötüye kullanım şikâyeti daha vardı. Kaydı 78 dakika erken durdurmuştum."
image: "images/posts/spoofed-abuse-reports/cover.jpg"
image_alt: "St. Petersburg semalarında uyarı damgalı dört zarf uçarken kar altındaki Kuma karanlık bir terminalin yanında kötüye kullanım raporunu okuyor."
thumbnail: "images/posts/spoofed-abuse-reports/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "Shinobi", "operations"]
toc: true
draft: false
---

21 Aralık saat 20:13 UTC'de önümde iki güvenlik duvarı sayacı vardı. Biri 15'i, diğeri sıfırı gösteriyordu. Üç dakika sonra 21 ve sıfırdı.

İlki, başkalarına ait SSH sunucularından gelmiş yanıtlara benzeyen paketleri sayıyordu. İkincisi, güvenlik duvarımın 22 numaralı porta giderken engellediği giden paketleri.

Tor duruyordu. Sunucuyu daha yeni kurmuştum.

{{< post-figure src="images/posts/spoofed-abuse-reports/cover.jpg" alt="Sessiz bir bilgisayarın yanında kötüye kullanım raporunu okuyan Kuma'nın üstüne kar yağıyor. Ayaklarının dibindeki kâğıtlarda soğuk kahve izleri var. St. Petersburg semalarında dört zarf daha uçuyor." class="post-figure--wide" >}}
Kuma (熊), Japoncada ayı demek. Noel tatilinde bu ayıyı kış uykusuna bırakmayı çok isterdim.
{{< /post-figure >}}

[JustHost](https://justhost.ru/)'un önerisiyle paket yakalamaya başladım. O akşam dosyayı onlara gönderdim, bir kopyasını da kendime sakladım. İçindeki son paket 21:23:15'te gelmişti.

Bir sonraki kötüye kullanım raporu **22:41:26** saatine aitti. Görünüşe göre sunucum yine 22 numaralı portu tarıyordu.

## Tekrar tekrar gelen şikâyetler

[ShinobiKuma](https://relays.brokenbotnet.com/#576E77EE), Rusya'nın St. Petersburg kentinde işlettiğim, çıkış rolü olmayan Tor aktarıcım. Tor ve ana makineye ayrı yönlendirme tabloları vererek onu [MidnightBSD üzerinde nasıl işlettiğimi yazmıştım]({{< relref path="posts/linux-bsd-sunos.md" lang="tr" >}}#midnightbsd--two-routing-tables-for-kuma). Şikâyetlerde geçen IP adresi `194.87.197.42`. Kuma'nın [Tor parmak izi](https://metrics.torproject.org/rs.html#details/576E77EE584906041FF504592E5C51EE471707A2) ise `576E 77EE 5849 0604 1FF5 0459 2E5C 51EE 4717 07A2`.

[VXG-NET](https://www.abuseipdb.com/user/169013)'in ilk kaydı 26 Kasım'a aitti. JustHost'un kayıtlarında ilk yeniden kurulum tarihim 29 Kasım olarak geçiyor.

16 Aralık'ta aynı hesap Kuma'yı yeniden raporladı. Panelde iki şikâyet gördüm ama destek ekibi ikisinin de aynı şikâyet olduğunu doğruladı. Ertesi gün yeniden kurulum istemeden kısıtlamayı kaldırdılar.

Üç gün sonra yine çevrimdışıydım. [JustHost'un 20 Aralık'taki yanıtı](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/02-Provider-Correspondence/01-JustHost-Response-RU.png), tarihleri neden bu kadar tanıdık bulduğumu açıkladı. Üç kayıttan yalnızca 19 Aralık'taki yeniydi. 22 Aralık'ta bağlantımın kesilmesine neden olan şikâyette üçünün de tekrar karşıma çıktığını gördüm.

İşte [dört kayıt](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/06-Recurring-Abuse-Complaint/01-VXG-NET-Report-2026-12-21.webp) tarih sırasına göre. Baştan sona UTC saatini kullanıyorum.

| VXG-NET raporu | Saat (UTC) |
| --- | --- |
| 26 Kasım 2026 | 13:49:05 |
| 16 Aralık 2026 | 17:51:42 |
| 19 Aralık 2026 | 22:23:53 |
| 21 Aralık 2026 | 22:41:26 |

Dördü de `169013` numaralı bildirimci tarafından *Port Scan* ve *Hacking* kategorilerinde gönderilmişti. Açıklamanın tamamı, noktalamasına varana dek her seferinde aynıydı.

```text
port=22, indicator_type=N/A
```

Ekran görüntülerini inceliyorsanız küçük bir tuzağa dikkat. [21 Aralık saat 20:44'te](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/06-Packet-Capture-and-AbuseIPDB.webp) API, iki bildirimciden **dört rapor** ve yüzde 13 kötüye kullanım güven puanı gösteriyordu. Bunların sadece üçü VXG-NET'tendi. Diğeri, ICS Labs'in 26 Kasım 12:07:16'da gönderdiği bir *Exploited Host* raporuydu. İlişkili olup olmadığını bilmiyorum. [Eski dışa aktarma dosyasındaki](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/03-AbuseIPDB/01-Original-Report-Export.csv) Temmuz 2026 ve Mart 2023 kayıtları da bu API anlık görüntüsünün dışında. [Spamhaus](https://check.spamhaus.org/results?query=194.87.197.42) kontrolüm sırasında bir sorun göstermedi.

## Kuma 22 numaralı portta ne yapıyordu?

Kendi SSH sunucum farklı bir portu dinliyordu. Bu bana VPS'in **dışarıya** hangi adreslere bağlanabileceği konusunda hiçbir şey söylemiyordu.

Kuma'nın [çıkış politikası](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/01-Technical-Evidence/05-Tor-Identity-and-Configuration.txt) `reject *:*` idi. Hiç kimse onu Tor ağından çıkmak ve başkasının makinesine SSH ile bağlanmak için son atlama noktası olarak kullanamazdı. Yine de VPS üzerindeki Tor dâhil bütün süreçleri hesaba katmam gerekiyordu.

MidnightBSD 4.0.10'da IPFW'nin `1202` numaralı kuralı, toplam 2.640 bayt tutan [44 paketi engellemişti](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/01-Technical-Evidence/07-IPFW-Accounting.txt). Kuralın günlük kaydını 20 girişle sınırlamıştım. [Tek tek inceleyebildiğim 20 paketten](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/01-Technical-Evidence/04-IPFW-Historical-Denials.txt) 18'i NTH302R1'e, ikisi NTH303R1'e gidiyordu.

[İkisi de Tor aktarıcısıydı](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/04-Public-Verification/01-Relay-References.txt). İkisi de diğer Tor aktarıcılarından bağlantı kabul ettikleri ORPort için 22 numaralı portu seçmişti.

Bu, Kuma'nın o iki adrese bağlanmayı denemesi için son derece sıradan bir neden sunuyordu. Günlük kaydı her paketi hangi sürecin gönderdiğini veya kalan 24 paketin nereye gittiğini göstermiyordu. Elimdeki en eski engelleme 1 Aralık'tandı. Kasım ayında ne olduğunu bununla açıklayamazdım.

Bu adresleri şikâyettekilerle karşılaştırmak istedim. Şikâyette tek bir hedef adresi bile yoktu.

## Yeni kurulum, aynı IP

JustHost verilerimi kurtarmam için 24 saat boyunca ağ erişimi verdi. Tor'u durdurmuş hâlde tutmam ve TCP 22 numaralı porta giden bağlantıları engellemem gerekiyordu. Yeni bir şikâyette sunucu yeniden ağdan koparılabilirdi.

SSH ile erişebiliyordum ama noVNC konsolu bakım nedeniyle kapalıydı. 21 Aralık'ta yeniden kurulumu JustHost benim için yaptı. Şablonlarda Debian 13 olmadığı için Debian 12 kullandık; ardından onu 13'e yükselttim. Her iki IP adresi de aynı kaldı.

Ek önlem olarak Kuma'ya SSH ile ulaşmak için [iki ara sunucu](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/SX6IGB2BTOEJIPUOULPNA4SH4C4O2OQZ/) kullanıyorum. Yeniden kurulumun ardından yalnızca anahtarla SSH, Fail2Ban ve kalıcı günlük kaydını yeniden yapılandırdım. Güvenlik duvarı gelen trafiği varsayılan olarak reddediyordu.

Bu sefer günlükler dolsa bile bir sayım olsun istedim. nftables'ı IPv4 veya IPv6 üzerinden TCP 22 numaralı porta giden her paketi engelleyip sayacak biçimde ayarladım. Yalnızca günlük kaydı hız sınırına tabiydi.

Engel yerleştikten sonra Tor'u kısa bir süre [tanımlayıcı yayımı kapalı olarak](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/04-Outbound-TCP22-Blocked.webp) çalıştırdım, ardından durdurup otomatik başlatmayı kapattım. [Kapatma günlüğünde](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/02-Tor-Shutdown-Evidence.txt) saat **19:59:27** olarak yazıyor. Noel'den birkaç gün önce [o iki sayacı](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/05-Firewall-Counters.webp) izlerken buldum kendimi.

22:41'deki rapor, Tor'u durdurduktan neredeyse üç saat sonra geldi. JustHost şikâyeti ertesi sabah, 22 Aralık saat 05:42'de aldı. [Kuma'nın bağlantısı yine kesildi](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/06-Recurring-Abuse-Complaint/03-JustHost-Investigation-Response.txt).

İki yeniden kurulum ve üç askıya alma. Kuma'yı yeniden kurma konusunda epey ustalaşmıştım. Oysa onu işletmeyi tercih ederdim.

## Sormadığım soruya gelen yanıtlar

Bir makineye SSH ile bağlandığımda normalde benim tarafım SYN adı verilen bir TCP paketi gönderir. Karşı taraf dinliyorsa SYN-ACK ile yanıt verir. Benim tarafım bunu ACK ile onaylar. Henüz SSH ile kimlik doğrulama aşamasına bile gelmeden gerçekleşen [üç aşamalı el sıkışma](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.5) budur. Kapalı bir port ise SYN paketine sıfırlama paketiyle yanıt verebilir.

Uzak adresleri çıkardıktan sonra iki paketin görünümü şöyleydi. İkisi de 21 Aralık'ta 22 numaralı porttan geldi. Saatleri tam saniyelere kısalttım.

| UTC | Kuma'nın portu | Bayraklar |
| --- | --- | --- |
| 20:44:24 | 53475 | RST-ACK |
| 20:46:34 | 47635 | SYN-ACK |

İki iletişimden de giden kısmı bulamadım.

Diyelim ki bir başkasının makinesine gelen paketin kaynak alanında benim IP adresim yazıyor. Yanıt nereye gider? Bana. Kaynak adresini biri sahte olarak belirlediyse bu IP sahteciliği, yani IP spoofing'dir. Bana geri gelen yanıtlara ise backscatter denir.

<figure class="post-figure">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 450 268" width="100%" role="img" aria-labelledby="kuma-flow-title kuma-flow-desc">
  <title id="kuma-flow-title">İstenmeyen bir yanıt Kuma'ya nasıl ulaşabilir?</title>
  <desc id="kuma-flow-desc">Kesikli ok, bilinmeyen bir göndericiden uzak TCP 22 numaralı porta giden ve Kuma'nın adresini taşıyan varsayımsal bir SYN paketini temsil ediyor. Düz ok, Kuma'da gözlenen yönü, yani 22 numaralı porttan gelen SYN-ACK veya RST-ACK paketini gösteriyor. İlk paket gözlenmedi.</desc>
  <rect width="450" height="268" rx="12" fill="#111e30"/>
  <g font-family="sans-serif" font-size="19" font-weight="bold" text-anchor="middle">
    <rect x="16" y="16" width="418" height="46" rx="8" fill="#302b31" stroke="#efb775"/>
    <text x="225" y="46" fill="#ffd191">Bilinmeyen gönderici</text>
    <path d="M42 63v37" stroke="#efb775" stroke-width="3" stroke-dasharray="6 5"/>
    <path d="m34 97 8 11 8-11" fill="#efb775"/>
    <text x="62" y="91" text-anchor="start" fill="#ffd191" font-weight="normal">Kuma adresli olası SYN</text>
    <rect x="16" y="110" width="418" height="46" rx="8" fill="#223653" stroke="#91b3eb"/>
    <text x="225" y="140" fill="#d9e6ff">Uzak TCP portu 22</text>
    <path d="M42 157v37" stroke="#6be4cd" stroke-width="3"/>
    <path d="m34 191 8 11 8-11" fill="#6be4cd"/>
    <text x="62" y="185" text-anchor="start" fill="#88efdc" font-weight="normal">Gözlenen SYN-ACK veya RST-ACK</text>
    <rect x="16" y="204" width="418" height="46" rx="8" fill="#163739" stroke="#6be4cd"/>
    <text x="225" y="234" fill="#c4fff3">ShinobiKuma</text>
  </g>
</svg>
<figcaption>Backscatter için olası açıklamalardan biri. Kuma'ya düz ok yönünden gelen paketleri gördüm. Kesikli bölüm benim varsayımım.</figcaption>
</figure>

[Gizli ayrıntıları çıkarılmış paket yakalamasında (PCAP)](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/07-TCP22-Packet-Capture-Redacted-IPv4.pcap) 109 IPv4 paketi var. 22 numaralı porttan **gelen** 52 SYN-ACK ve 50 RST-ACK saydım. Kalan yedisi Kuma'nın 22 numaralı portuna **gelen** SYN paketleriydi. İçinde 22 olan her şeyi sayarsanız o yedi paketi diğerleriyle karıştırmak kolay.

O zaman aralığında TCP/22 ile ilişkili, dışarı giden hiçbir IPv4 paketi yakalamadım. Birbiriyle ilgisiz 24 IPv6 kaydını çıkardım ve herkese açık kopyadaki bağlantı katmanı adreslerini temizledim. [Yakalama notlarında](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/08-Packet-Capture-Summary.txt) tam saatler ve her iki dosyanın özetleri bulunuyor.

JustHost'a 22:41'i kapsayan bir yakalama göndermeyi çok isterdim. Benimki 78 dakika erken durmuştu. Ayrıca nftables kuralındaki sıfır yalnızca o kuraldan ne geçtiğini söyler. Bir makineden ham paket göndermenin her yolunu elemez.

O yüzden JustHost'a VPS'imden ayrılırken **kendilerinin** ne görebildiklerini sormaya devam ettim.

## Bu raporlar başka kimlere gidiyordu?

[Pierre Bourdon'un Ekim 2024 tarihli yazısını](https://delroth.net/posts/spoofed-mass-scan-abuse/) okurken delroth'un giden taramaları arayıp ters yönden gelen sıfırlama paketlerini bulduğu bölüm tanıdık geldi. Hangi Tor aktarıcılarının 22 numaralı portu kullandığını kontrol etmek gibi gayet makul bir işe de girişmişti.

Ertesi ay [gus, Tor Project'in soruşturmasını yazdı](https://blog.torproject.org/defending-tor-mitigating-IP-spoofing/). Koordineli bir kaynak adresi sahteciliği saldırısı, çıkış olmayan aktarıcılar dâhil Tor altyapısı hakkında şikâyetlere yol açmıştı. Topluluk, InterSecLab ve GreyNoise'un yardımıyla kaynağı belirleyip 7 Kasım 2024'te durdurdular. Bu yazıyı JustHost'a gönderdim. Bunu yapan her kimse iki yıl sonra Kuma'da olanla onu bağlayan bir kanıtım yoktu.

22 Aralık'ta [tor-relays listesine yazıp](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/thread/CZHZFJYWUTOUVYNTNRIQSZ6OJUZQJRNT/) aynı bildirimciden rapor alan başkası olup olmadığını sordum.

[Marco Moock](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/XOS2B75WIY3SS7C7L6TBVFZJC2EESWHM/) açık soketleri ve güvenlik duvarının bağlantı takip tablosunu kontrol etmeyi önerdi. Hemen yapmak isterdim. SSH ulaşılamaz durumdaydı, konsol da hâlâ kapalıydı. Bir sunucunun bağlantısını kesip sonra üzerinde ne olduğunu araştırmaya çalışmanın ufak bir sakıncası var.

[ClaireNET'ten Ali](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/Z75INPFZJFF3XK7LZDU74VQS34LXTVFQ/), farklı yerlerden gelen şikâyetlerle uğraşmıştı. Ali'nin durumunda işe yarayan şey, sağlayıcının dışarıya giden 22 numaralı portu bizzat engellemesi ve backscatter'ı açıklayan bir not bırakması olmuştu. Ben de sağlayıcı tarafında engel istedim.

Başka bir işletmeci, forest, beni [LowEndTalk'taki bir tartışmaya](https://lowendtalk.com/discussion/comment/5029074/#Comment_5029074) yönlendirdi. [Listede forest'ın anlattığına göre](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/XQSK47XSTDS3HNMZN5L3ET7RKIPAMW4V/), tartışmalı süre boyunca JustHost dışarıya giden hiçbir 22 numaralı port paketi görmemişti. O sunucular geçersiz paketleri sessizce düşürüyordu ama şikâyetler gelmeye devam ediyordu. Forest'ın öne sürdüğü olasılıklardan biri, birinin iki tarafa ayrı ayrı sahte trafik gönderiyor olmasıydı. Benim taraftan yakalamamdaki ana makinelerin şikâyetlerle ilgisi olup olmadığını anlayamadım.

VXG-NET adını [ENTERNET'in IX üye listesinde](https://www.enternet.jp/services/ix/members/) de bulduk. [Forest zaten](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/D43Y6XA5W2BMJFYJNWO4EEBZFHALNOSB/) ENTERNET'e, bir Japon üniversitesinin ağ işletim merkezine ve başka bir aktarıcı işletmecisine yazmıştı; ben de yeni bir e-posta turunu erteledim. IX üyesi ile AbuseIPDB hesabının isim dışındaki ortaklığını hâlâ bilmiyorum.

[George](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/YDIPATZ2ZSM5ZOPBWDK4JOLZA3O72A63/) açıklamayı sözde taramaları alanların da önüne getirmeyi önerdi. Onların günlüklerinin nasıl görüneceğini düşünmek yardımcı oldu. Gelen bir SYN üzerinde IP adresimi doğru biçimde kaydetmiş olabilirler; benimse o paketi gönderdiğime ilişkin hiçbir kaydım olmayabilir.

Noel boyunca Kuma'nın güvenlik duvarı kurallarını yeniden yazabilirdim ama başka bir ağdaki biri yine IP adresimi bir SYN paketine koyabilirdi. Güvenlik duvarımın göreceği ilk paket yanıt olabilirdi.

İşte [BCP 38](https://www.rfc-editor.org/rfc/rfc2827) burada devreye giriyor. O SYN paketini taşıyan sağlayıcı, kaynak adresini paketi gönderen müşteriye tahsis edilmiş aralıklarla karşılaştırabilir. Kaynak adresi bu aralıkların dışındaysa paket internete ulaşmadan düşürülebilir. Bir müşteri olarak yapabileceğim şey, JustHost'tan Kuma'nın 22:41'de gerçekten ne gönderdiğini kontrol etmelerini istemekti.

### 22 numaralı portu engelli mi bırakmalıyım?

[Roger Dingledine](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/7N3J4WOLAHBXTI7KM7NSOH7Q765RYOE6/), kendi IPFW günlüklerimle şimdiden gösterebildiğim noktaya dikkat çekti. Bir aktarıcı ORPort olarak 22'yi kullanabilir. Köprü de kullanabilir. Kalıcı engel, geçerli bir aktarıcı bağlantısını önleyebilir veya köprünün erişilebilirlik testini geciktirebilir.

Geçici bir engel, özellikle sağlayıcı bunu bağımsız olarak doğrulayabiliyorsa tartışmayı çözmeye yardımcı olabilir. Normal işletimde [Tor'un giden bağlantı filtreleriyle ilgili tavsiyelerine](https://support.torproject.org/relays/running/configure-outgoing-filters/) uyardım. Lütfen sorun giderme kuralımı kendi aktarıcı kurulumunuza kopyalamayın.

## JustHost 22:41'de ne gördü?

Noel günü, kendi yakalamamın kaçırdığı on beş dakikayı sonunda inceleme fırsatım oldu. JustHost mühendisleri **21 Aralık 22:35-22:50 UTC** aralığını kontrol etmişti. Aşağıdaki Rusça yanıtı okuyorsanız bu, 22 Aralık Moskova saatiyle 01:35-01:50'ye karşılık geliyor.

{{< post-figure src="images/posts/spoofed-abuse-reports/network-findings-2026-12-25.png" alt="JustHost'un ayrıntıları gizlenmiş Rusça yanıtı, kontrol ettikleri aralıkta dışarı giden trafiğin neredeyse olmadığını ve 22 numaralı port taramasının bulunmadığını belirtiyor. Önceki üç tarih için port bazında verileri yoktu." class="post-figure--terminal" >}}
JustHost, 25 Aralık. [İngilizceye yaptığım çeviri](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/07-Independent-Network-Investigation/02-JustHost-Network-Findings-EN.txt). Yanıtın içindeki saatler Moskova saatidir.
{{< /post-figure >}}

Mühendisleri VPS'imden **dışarıya yönelik 22 numaralı port taraması olmadığını**, hatta dışarıya giden trafiğin neredeyse hiç bulunmadığını tespit etmişti. Karşılığında giden bağlantılar olmadan gelen SYN-ACK ve RST-ACK paketlerini üçüncü bir tarafın IP adresimi taklit etmesine özgü belirtiler olarak tanımladılar.

Önemli olan zaman aralığı için kendi makinemin dışından aldığım ilk yanıttı bu. Kayıtlarının nerede yetersiz kaldığını da açıkça söylediler. 26 Kasım, 16 Aralık veya 19 Aralık için eşdeğer port bazında verileri yoktu.

VPS'in bağlantısı hâlâ kesikti. Yenileme tarihi ertesi gündü.

## Kötüye kullanım e-postalarını kim alıyor?

[JustHost InterLIR'a yazmamı istedi](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/07-Independent-Network-Investigation/04-InterLIR-Referral-EN.txt). VPS'in ücretini JustHost'a ödüyorum. InterLIR nereden çıktı?

RIPE veritabanında `194.87.197.42` adresini aradım. O tek kayıttaki bağlantıları izleyince epey farklı kuruluşla karşılaşıyorsunuz.

* Üst [194.87.0.0/16 tahsisi](https://rest.db.ripe.net/ripe/inetnum/194.87.0.0%20-%20194.87.255.255.json), [Reliable Communications s.r.o.](https://rest.db.ripe.net/ripe/organisation/ORG-RCS23-RIPE.json) adına kayıtlı. Ülke alanında CZ yazıyor. VPS'im Rusya'daydı.
* Daha özel olan [194.87.196.0/23 ataması](https://rest.db.ripe.net/ripe/inetnum/194.87.196.0%20-%20194.87.197.255.json), [Baxet Group Inc.](https://rest.db.ripe.net/ripe/organisation/ORG-BGI3-RIPE.json) ve `interlir-mnt` bakım sorumlusunu listeliyor. [Kötüye kullanım iletişim kaydını](https://rest.db.ripe.net/ripe/role/ACRO45564-RIPE.json) izleyince `ripe@interlir.com` adresi karşınıza çıkıyor.
* [RIPEstat](https://stat.ripe.net/data/network-info/data.json?resource=194.87.197.42), /23 önekinin [AS51659](https://rest.db.ripe.net/ripe/aut-num/AS51659.json), [LLC Baxet](https://rest.db.ripe.net/ripe/organisation/ORG-LB12-RIPE.json) tarafından duyurulduğunu gösteriyordu. Baktığımda [RPKI kontrolü](https://stat.ripe.net/data/rpki-validation/data.json?resource=AS51659&prefix=194.87.196.0/23) geçerliydi. Bu, AS'nin rotayı duyurmaya yetkili olduğunu söylüyor. Belirli bir TCP paketini kimin gönderdiğini ise söylemiyor.

E-posta adresini böyle açıklamış oldum. Aralarındaki ticari düzenlemeler neyse, kayıt sorgusuna bakarak anlayabileceklerimin ötesinde.

25 Aralık'ta kötüye kullanım iletişim adresimden IP'yi, son raporun saatini, JustHost'un bulgularını ve yakalamamı içeren imzalı bir e-posta gönderdim. Hedef IP ve portları, saat dilimiyle birlikte kesin zaman damgalarını, ilk tespit kayıtlarını ve sunucumu kaynak olarak nasıl belirlediklerini sordum.

JustHost yanıtı kendilerine iletmemi istemişti. InterLIR beni bir adımdan kurtarıp kendi e-postamı doğrudan JustHost'a yönlendirdi.

Ekinde cevap yoktu. Destek ekibi InterLIR'ın 22 Aralık şikâyetinde dakika düzeyinde aynı dört saatin, *Port Scan*, *Hacking* ve 22 numaralı portun yer aldığını doğruladı. Hedef yok, saat dilimi yok, ağ günlüğü yok. Bu girişleri AbuseIPDB raporlarıyla eşleştirebiliyorduk. InterLIR'ın bunları nasıl edindiğini hâlâ bilmiyorum.

JustHost da hedef adresleri, portları, saatleri, günlükleri ve IP'min kaynak olarak belirlenme gerekçesini doğrudan InterLIR'dan istedi. Şikâyetin geri çekilmesini talep ettiler. InterLIR hiç yanıt vermese bile kendi ağ verilerini kullanarak itirazımı değerlendirebileceklerini kabul ettiler.

### Sadece benim adresim miydi?

Aynı hesabın aynı ağdaki başka adresleri ne sıklıkla raporladığını merak ettim. Böylece Noel günü ne okuyacağım belli oldu.

AbuseIPDB'yi 365 günlük bir pencereyle `194.87.197.0/24` içindeki her adres, JustHost web sitelerinin yedi adresi ve bir ek Baxet adresi için sorguladım. Kaydettiğim sonuçlarda **264 adres için 838 rapor** vardı. VXG-NET'in raporladığı tek adres Kuma'nınkiydi.

O /24 aralığını, içinde bulunduğum için seçtim. JustHost'un çok geniş bir bölümünü incelememiş oldum. Ayrıca bu sonuç, birinin Kuma'yı özellikle hedef alıp almadığına dair çok az şey söylüyor.

Bu örneklemin dışında [tor-relays listesinde daha önce bahsettiğim](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/FXMKS7KSQGW7LFEBIQFHTRUOHWHAZ6WK/) 1AEO'nun çıkış rolü olmayan [token aktarıcısı](https://metrics.1aeo.com/relay/6AF0FA4268DA70A58D5C97247D9E9377DDDBA0A3/) için [64.65.62.41 adresinde](https://www.abuseipdb.com/check/64.65.62.41) benzer raporlar vardı. Orada gördüğüm en son rapor 21 Aralık 18:26:50'deydi.

Kuma'yı farklı bir aralıktan, tercihen doğrudan ana makineye tahsis edilmiş bir adrese taşıyıp taşıyamayacağımı sordum. JustHost konumdaki havuzdan otomatik adres atıyor. Belirli bir aralık ya da sahip vaat edemediler. Hem sorun bir aktarıcının herkese açık adresini takip ediyorsa yeni bir adres ne kadar süre yardımcı olurdu?

## Üçüncü kurulum yok

Aralık 2025'ten beri JustHost müşterisiyim. Gelecek birkaç aya yetecek parayı çoktan hesaba yatırmıştım ve erişemediğim VPS için bir ay daha ödemek üzereydim. Haklarını teslim etmek gerek, JustHost yenileme tarihimi 26 Aralık'tan 1 Ocak'a aldı. Bana altı gün daha verdiler.

27 Aralık'a kadar [şikâyeti geri çekip ağ erişimini yeniden açmışlardı](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/07-Independent-Network-Investigation/07-JustHost-Final-Decision-EN.txt). Mühendislerinin bulguları yeterliydi. Kurulumu koruyabilecektim ve artık InterLIR'dan yanıt beklemeleri gerekmiyordu. İhlal işaretinin otomatik olarak temizleneceğini ve IP ya da konumu yeniden değiştirebileceğimi söylediler. Bu kısmı bağımsız olarak doğrulamadım.

27'sinde InterLIR'a canlı sohbetten tekrar ulaştım. Otomatik bir alındı yanıtı aldım. Talep portallarını da denedim ama tamamlanmış profil istiyordu. Oradan bir talep göndermedim. JustHost şikâyeti kapadığında ikimizin de elinde istediğim hedef adresler veya günlükler yoktu. InterLIR'ın kendi tarafında herhangi bir şeyi temizlediğine ilişkin onayım yok.

AbuseIPDB hesabımdan rapor kaldırma isteği de göndermiştim. Güvenlik duvarı kayıtlarını paylaştım ve yeni raporlar ile yanıtlar geldikçe onlara gönderdiğim klasöre kanıt ekledim. [Raporlama politikalarındaki](https://www.abuseipdb.com/reporting-policy) iki satır özellikle ilgiliydi. Kaynağın sahte olmasının muhtemel olduğu raporları kabul etmiyorlar; bir TCP bağlantısının raporlanabilmesi için de üç aşamalı el sıkışmanın tamamlanmasını şart koşuyorlar.

Bu nedenle SYN-ACK'ten **sonra** ne geldiğini görmek istemiştim. Karşı taraftaki makine son ACK'yi hiç gördü mü?

{{< post-figure src="images/posts/spoofed-abuse-reports/takedown-2026-12-29.png" alt="AbuseIPDB, 29 Aralık 2026'da 194.87.197.42 için rapor kaldırma isteğini Approved (onaylandı) olarak gösteriyor." class="post-figure--terminal" >}}
29 Aralık. [Onay e-postası](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/08-AbuseIPDB-Resolution/01-Takedown-Approval-Email-Redacted.png) raporların kaldırıldığını doğruladı. [O günkü herkese açık sorguda](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/08-AbuseIPDB-Resolution/03-Clean-IP-Status.png) yüzde 0 kötüye kullanım güven puanı ve hiçbir rapor görünmüyordu.
{{< /post-figure >}}

Daha önce [Kuma'nın IP sayfasını](https://www.abuseipdb.com/check/194.87.197.42) açıp okuyacak hiçbir şey bulmadığıma bu kadar sevindiğimi sanmıyorum. Sahte olduğundan şüphelendiğim paketlerin nereden çıktığını, kimin gönderdiğini, neden gönderdiğini hâlâ bilmiyorum. Onay, VXG-NET'in ne gördüğünü söylemiyor ve herhangi birinin bilerek hatalı rapor verdiğini de ortaya koymuyor.

## Kanıtları erişebileceğim bir yerde tutmak

İşe günlükleri ve ekran görüntülerini özel olarak göndermekle başladım. Her yeni şikâyette hangi tarihleri zaten ele aldığımızı, hangi sistemi çalıştırdığımı ve hangi kanıtın hangi saati kapsadığını açıklamam gerekiyordu. Hatta ilk README dosyam yazdığım günün sonunda eskimişti.

O [ilk README'yi](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/01-Technical-Evidence/00-Original-README-2026-12-21.txt), ilk rapor dışa aktarması, güvenlik duvarı günlüklerinden bölümler, ayrıntıları çıkarılmış IPv4 yakalaması, Rusça destek yanıtları ve İngilizce çevirileri, ayrıca rapor kaldırma kararıyla birlikte [Shinobi Public Archive](https://archive.brokenbot.net/)'da tuttum. Saatleri eşleştirmeye çalışıyorsanız [zaman çizelgesiyle](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/07-Independent-Network-Investigation/05-Investigation-Timeline-UTC.txt) başlayın. [Klasörün tamamını ZIP olarak da indirebilirsiniz](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence-2026-12-29.zip).

[SHA-256 doğrulama manifestini](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/SHA256SUMS.txt) [OpenPGP anahtarımla](/0xB3BD6196E1CFBFB4.asc) imzaladım. [Ayrık imza](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/SHA256SUMS.txt.asc), paylaştığım dosyaların elinizdekilerle aynı olduğunu kontrol etmenizi sağlıyor. Ayrıntıları çıkarılmamış asılları özel olarak sakladım.

## Neden hâlâ Rusya'da bir aktarıcı istiyorum?

[29 Aralık'ta listeye tekrar yazdığımda](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/WHEZ6BEWHR5TFC3EIKZ65I7YAKMIY73L/) Tor durmuş, VPS kapatılmış durumdaydı. Bu kez kendim kapatmıştım.

JustHost çıkış rolü olmayan bir aktarıcı işletmeme izin verildiğini doğruladı. Yeniden açarsam ertesi gün aynı tek satırlık açıklamayla yeni bir şikâyet gelince ne olacağını sordum.

Bağlantımın açık kalacağını vaat edemediler. Tor'u yeniden başlatmadan önce giden 22 numaralı port engelinin de yerinde olmasını istediler. Ağ kısıtlaması otomatik. Port tarama şikâyetlerinde normal prosedürleri her olay ayrı değerlendirilmek üzere yeniden kurulum gerektiriyor. İncelemelerini ve günlüklerimi ilerideki değerlendirmelere dâhil edeceklerini söylediler. Tor yapılandırmasının ve kimlik anahtarlarının bir kopyasını sunucu dışında tutmamı da önerdiler.

Bu iyi bir tavsiye. Yedekleri şifreli tutun ve geri yükleyebildiğinizden emin olun. Bu haftadan sonra bir şey daha eklerdim: Kanıtları da sunucu dışında saklayın. Bir günlüğe en fazla ihtiyaç duyduğunuz an, SSH erişimini kaybettiğiniz an olabilir.

Barındırma tarafındaysanız JustHost'un benim için yaptığı en yararlı şey, VPS'imin **dışından** on beş dakikalık trafiği incelemekti. Lütfen bu verileri bir itirazı incelemeye yetecek kadar saklayın ve müşteriyi yeniden askıya almadan önce hangi girişleri zaten çözüme kavuşturduğunuzu kontrol edin. Raporu siz gönderiyorsanız hedefi, saat dilimini ve el sıkışmadan ne gördüğünüzü belirtin. İki zaman damgası seti de elimde olsaydı Noel'i ikisini karşılaştırarak geçirmeye seve seve razı olurdum.

VPS'i iptal etmek gayet makul bir karar olurdu. Bir ay daha barındırma ücretini bütçeye koyabilirim. Birileri ne zaman adresi bir günlükte görse bir akşam daha makineyi baştan kurmayı planlamak çok daha zor.

[İyiliğin karşılığını vermek]({{< relref path="posts/tor-relays-project.md" lang="tr" >}}) yazımda Tor'a doğrudan ulaşamadığımda köprü istemek zorunda kaldığımı anlatmıştım. [Köprü](https://bridges.torproject.org/), herkese açık aktarıcı adresleri engellendiğinde birine başka bir giriş yolu sağlıyor. Kuma'nın adresi zaten açıkça herkese açık listede. Onu St. Petersburg'a koymak Rusya'daki birini bu engelin ötesine geçirmiyor. Orta aktarıcı olarak, birisi başka bir yoldan girebildikten sonra diğer aktarıcılar arasındaki trafiği taşıyor.

Her iki türünü de çalıştırıyorum. Birincisine ihtiyaç duyduğumu ve devrenin geri kalanını nasıl doğal karşıladığımı hatırlıyorum.

[Başka bir aktarıcı]({{< relref path="posts/diversity-first.md" lang="tr" >}}) için yer ararken ülkeyi, adresi duyuran otonom sistemi ve orada bakımını yapabileceğim işletim sistemlerini kontrol ediyorum. Sonraki birkaç aktarıcıyı destek ekibini tanıdığım ve çalışan kurulumu birkaç dakikaya sığdırabildiğim ağlara yerleştirmek kolay olurdu. Sonra bir sağlayıcının tek kararı birkaçını birlikte devre dışı bırakabilirdi.

Bir ülkede aktarıcı çalıştırmak her zorlaştığında o ülkeyi elersem barındırmaktan memnun kalacağım yerlerin listesi çok kısa olacak. İlk vazgeçtiğim yerlerin insanların zaten Tor'a ulaşmakta zorlandığı yerler olmasını istemiyorum.

Noel'lerinin bir bölümünü benimle 22 numaralı portu incelemeye ayıran tor-relays listesindeki herkese teşekkürler. <3

Hâlâ Kuma'yı Rusya'da çalıştırmak istiyorum. Onu yeniden açmadan önce bir barındırma sağlayıcısıyla iki meseleyi çözmem gerekiyor. Kuma, 22 numaralı portu kullananlar dâhil diğer aktarıcılara erişebilecek mi? Aynı dört tarih altında beşinci bir tarihle karşımıza çıkarsa diski silmeden önce o beşinciyi inceleyebilir miyiz?
