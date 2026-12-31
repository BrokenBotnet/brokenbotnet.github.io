---
title: "Tor çıkış aktarıcısı işletmenin sorumlulukları"
seo_title: "Tor çıkış aktarıcısı işletmenin getirdiği operasyonel sorumluluklar"
date: 2025-12-15
lastmod: 2026-10-30
description: "Bir aktarıcı herkese açık internete ulaşan son atlama noktası olduğunda neler değişiyor? Sağlayıcı onayı ve çıkış politikasından kötüye kullanım yönetimine ve DNS'e."
summary: "Çıkış aktarıcısı benzersiz bir kapasite sağlar ama hedeflerin gördüğü adres de ona aittir. İşletmek şeffaflık, sağlayıcı desteği, bilinçli politika ve kötüye kullanım prosedürü gerektirir."
image: "images/posts/running-tor-exit/cover.jpg"
image_alt: "Turkuaz bir trenin tünelden çıkıp güneşli sahil viyadüğüne ulaşması"
thumbnail: "images/posts/running-tor-exit/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "exit-relay", "operations", "abuse-handling", "privacy"]
toc: true
draft: false
---

{{< release-update page="posts/v2.2.1" label="Tor Guard Relay v2.2.1 yayımlandı" >}}Tor 0.4.9.15+ ve dizin isteklerine yönelik savunmalarıyla birlikte. Yükseltme kılavuzu, konteyneri yeniden oluşturduğunuzda çıkış aktarıcınızın kimliğini nasıl koruyacağınızı açıklıyor. Aşağıdaki politika ve ekran görüntüleri ilk dağıtıma ait.{{< /release-update >}}

Bir orta aktarıcı, diğer aktarıcılar arasında şifreli Tor trafiğini iletir. Çıkış aktarıcısı (Exit) farklıdır: Tor ağından herkese açık internet üzerindeki bir hedefe giden son atlama noktası.

Hedef, kullanıcının adresini değil çıkış aktarıcısının adresini görür. Rolün sağladığı gizlilik özelliği bu; işletmecinin sorumluluğu da buradan kaynaklanır. Şikâyetler, otomatik engeller ve trafikle ilgili sorular çıkış adresine ulaşır.

Çıkış aktarıcısı işletmek yalnızca yapılandırma değişikliği değil.

{{< post-figure src="images/posts/running-tor-exit/cover.jpg" alt="Turkuaz bir trenin tünelden çıkıp güneşli sahil viyadüğüne ulaşması" class="post-figure--wide" >}}
Çıkış aktarıcısı Tor kullanıcılarıyla herkese açık internet arasındaki sınırda yer alır. Teknik politika, sağlayıcılarla ilişkiler, kötüye kullanım yönetimi ve güvenilirlik orada buluşur.
{{< /post-figure >}}

## Önce sağlayıcının onayı

Sağlayıcı çıkış trafiğini yasaklıyorsa veya ilk şikâyetten sonra hesabı kapatıyorsa en ucuz sunucu bile işe yaramaz.

Dağıtımdan önce şu sorulara açık yanıtlar istiyorum:

- Sağlayıcı Tor çıkış aktarıcılarına açıkça izin veriyor mu?
- Kötüye kullanım raporları otomatik fesih sebebi olarak görülmek yerine işletmeciye iletiliyor mu?
- Ters DNS, adresi Tor çıkış aktarıcısı olarak tanımlayabiliyor mu?
- Sunucu özel bir adres kullanabiliyor mu?
- Sağlayıcı işletmecinin aktarılan trafiğin kaynağı olmadığını anlıyor mu?
- Sunucu, sağlayıcı ve işletmeci hangi yetki alanlarına tabi?

Tor'un hukuki SSS sayfası İSS'yi bilgilendirip rol hakkında şeffaf olmayı öneriyor.[^legal-faq] Sağlayıcının desteği, dağıtımdan sonra dönüp bakılacak bir evrak işi değil, tasarımın bir parçası.

## Çıkış aktarıcısını kişisel hizmetlerden ayırın

Tor Project, çıkış aktarıcısında özel sunucu ve adres kullanılmasını öneriyor.[^exit-setup] Kişisel e-postalarımın, web sitelerimin, yönetim trafiğimin veya ilgisiz altyapının hedeflerce Tor trafiğiyle ilişkilendirilen adresi paylaşmasını istemiyorum.

Ayrım hem açıklamayı hem sınırlandırmayı kolaylaştırıyor. Ters DNS, varsa WHOIS bilgisi, çıkış aktarıcısı bildirimi ve iletişim kayıtlarının hepsi tutarlı biçimde tek bir amacı anlatabiliyor.

Ana makine adı Tor Project'e aitmiş gibi görünmeden rolü açık kılmalı. `tor-exit` gibi bilgi veren bir PTR kaydı, soruşturma yürüten birinin şikâyeti üst makama taşımadan önce adresi anlamasına yardım eder.

## Çıkış politikam bilerek seçici tutuluyor

Çıkış politikası, aktarıcının hangi hedef portlara trafik taşıyacağını tanımlar. Dekoratif bir yapılandırma bloku değildir. İşletmecinin hangi trafiği desteklemeye hazır olduğunun ve işletim açısından hangi riskleri ele almayı göze aldığının kamuya açık ifadesidir.

Çıkış aktarıcım `ShinobiKenshin`, parmak izi `64CE119D87F0A28F31D74280FB9675D880CA4BFA`. Yayımlanmış politikası ve ağ durumu hem [1AEO Metrics][shinobi-1aeo] hem de [Tor Relay Search][shinobi-tor-metrics] üzerinden görülüyor. Herkese açık tanımlayıcıyı 13 Temmuz 2026'da bu yazıyla karşılaştırdım. İzin listesi, üretime kopyalanmış genel bir politika değil; aktarıcıyı işlettikten sonra desteklemeye hazır olduğum hizmetleri yansıtıyor.

Politika önce özel, loopback, link-local, aktarıcıya ait ve açıkça koruma altına alınmış altyapı adreslerini reddediyor. Bu, çıkış aktarıcısının kendi ana makinesine, yerel ağlara veya onun üzerinden asla hedef olmaması gereken başka adreslere erişmek için kullanılmasını önlüyor. Ancak bundan sonra herkese açık izin listesi başlıyor:

```text
ExitPolicy accept *:20-21
ExitPolicy accept *:43
ExitPolicy accept *:53
ExitPolicy accept *:80-81
ExitPolicy accept *:443
ExitPolicy accept *:5222-5223
ExitPolicy accept *:6667-7000
ExitPolicy accept *:8008
ExitPolicy accept *:8082
ExitPolicy accept *:8332-8333
ExitPolicy accept *:8888
ExitPolicy accept *:9418
ExitPolicy accept *:18080-18081
ExitPolicy accept *:50002
ExitPolicy accept *:64738
ExitPolicy reject *:*
```

İzin listesi, sınırsız politikadan kaçınarak aktarıcıyı sıradan web gezintisi dışındaki işler için de yararlı tutuyor:

| Portlar | Politikanın kapsadığı yaygın kullanım |
|---|---|
| `20-21`, `43`, `53` | FTP, WHOIS ve hedef 53 numaralı porta TCP bağlantıları |
| `80-81`, `443`, `8008`, `8082`, `8888` | Web ve seçilmiş alternatif uygulama portları |
| `5222-5223` | XMPP mesajlaşması |
| `6667-7000` | Yaygın IRC portları ve ilgisiz hizmetleri de içerebilen daha geniş çevre aralığı |
| `8332`, `8333` | Sırasıyla yaygın Bitcoin JSON-RPC ve eşler arası iletişim portları |
| `9418` | Git protokolü |
| `18080`, `18081` | Sırasıyla yaygın Monero eşler arası iletişim ve RPC portları |
| `50002` | TLS üzerinden Electrum |
| `64738` | Mumble sesli iletişimi |

SMTP gönderimi ve SSH gibi portlar kabul edilmiyor. İzin listesi dışındaki her şey sondaki `reject *:*` kuralına ulaşıyor. Bu sınır, çıkış aktarıcısını yalnızca HTTPS ile kısıtlamadan gereksiz kötüye kullanım riskini azaltıyor. Port numaraları bu kuralların desteklemeyi amaçladığı hizmetleri tanımlıyor, ancak bir port numarası tek başına hedefin hangi uygulama protokolünü çalıştırdığını kanıtlayamaz.

Doğrudan e-posta teslimi ve gönderim portlarını, `25` numaralı porttaki SMTP ile `465` ve `587` üzerinden mesaj gönderimi de dâhil, bilerek engelliyorum. Sondaki ret kuralı `110`, `143`, `993` ve `995` portlarındaki doğrudan POP3 ve IMAP erişimini de engelliyor. Bu protokollere izin vermek spam, kimlik bilgileri kötüye kullanımı, hesap ele geçirme girişimleri, e-posta engel listeleri ve orantısız sayıda sağlayıcı şikâyeti riskini artırırdı. O risk, HTTPS üzerinden webmail'i hâlâ güvenli biçimde kullanabilen insanlara çok az değer katarken çıkış aktarıcısının uzun vadeli işletimini tehdit edebilirdi. Herhangi bir Tor devresinin arkasındaki kişiyi tanımlayamıyor ya da yargılayamıyorum. Bu nedenle sınır port düzeyinde tutarlı biçimde uygulanıyor. Aktarıcıyı sürdürülebilir kılmak için verilmiş bir işletim kararı, tek tek kullanıcıları inceleme veya kontrol etme girişimi değil.

Aktarıcı çalıştıkça politika daha açık hâle geldi. Web erişimi ile seçilmiş iletişim, geliştirme ve eşler arası hizmetler kullanılabilir kalırken doğrudan posta protokolleri ve yönetim erişimi sınırın dışında tutuluyor. Politikayı kamuya açık tanımlayıcıdan doğruluyorum çünkü ağın yayımlanmış görünümü yerel dosyanın tek başına anlattığından daha önemli.

Önemli olan her çıkış işletmecisinin benim listemi kopyalaması değil. İşletmecilerin sağlayıcıları, yetki alanları, kapasiteleri ve kötüye kullanım yönetimine karşı toleransları farklı. Alınacak ders, politikanın bilinçli, belgelenmiş, yerelde korunmuş ve herkese açık aktarıcı tanımlayıcısından doğrulanabilir olması.

tor-guard-relay aynı modeli `TOR_EXIT_POLICY` üzerinden ifade edebiliyor. Konteyner dağıtımı virgülle ayrılmış açık bir izin listesi ve ardından son bir ret kuralı kullanabiliyor. Dağıtılan politika ve yeniden kullanılabilir proje böylece aynı ilkeye dayanıyor: açıklanmamış bir varsayılana güvenmek yerine izin verilen trafiği görünür kılmak.

## Çıkış aktarıcısı bildirimi yayımlayın

Bir çıkış aktarıcısı bildirimi şunları açıklamalı:

- Adresin Tor çıkış aktarıcısı işlettiğini.
- İşletmecinin tekil bağlantıların kaynağı olmadığını.
- Tor'un birbirinden bağımsız birçok kişinin kullandığı anonimlik ağı olduğunu.
- Kötüye kullanım bildiriminden sorumlu kişilerin nereden daha fazla bilgi edinebileceğini veya işletmeciye ulaşabileceğini.

Herkese açık [Tor çıkış bildirimi](https://tor-exit.brokenbotnet.com/) ShinobiKenshin için bu bağlamı sağlıyor. Sunucuyu bir çıkış aktarıcısı olarak tanımlıyor, aktarıcı ayrıntılarını yayımlıyor, işletmecinin neleri tespit edip neleri edemeyeceğini açıklıyor ve kötüye kullanım irtibatlarına hangi bilgilerin raporu işleme alınabilir kıldığını anlatıyor.

Bildirim her şikâyete karşı kalkan değil. Tanınmayan bir IP adresinden doğru bir açıklamaya ulaşmanın hızlı yolu. Ters DNS ve sağlayıcı kayıtları aynı mesajı desteklemeli.

## İlk rapordan önce kötüye kullanım prosedürü oluşturun

Kimsenin takip etmediği bir kötüye kullanım posta kutusu, belgelenmiş bir süreçten daha kötüdür.

Olgulara dayalı, sakin bir hazır yanıt istiyorum:

1. Adresin Tor çıkış aktarıcısına ait olduğunu doğrulayın.
2. Bildirilen kaynak adresinin birçok kişinin kullandığı bir aktarıcıya ait olduğunu açıklayın.
3. Aktarıcının sahip olmadığı kullanıcı veya trafik bilgisi hakkında iddiada bulunmaktan kaçının.
4. Ağı açıklayan Tor Project kaynaklarına bağlantı verin.
5. Şikâyeti ve yanıtı işletim kayıtları için saklayın.
6. Hukuki talepleri doğaçlama ele almak yerine yetkin hukuk danışmanına taşıyın.

Bu hukuki tavsiye değil. Kanunlar ve pratik riskler yetki alanına göre değişiyor. O belirsizliğe hazırlıklı olmayan bir işletmeci bunun yerine köprü veya çıkış olmayan aktarıcı işletmeli.

## DNS de çıkış aktarıcısının sağlığının parçası

Çıkış aktarıcıları Tor istemcileri adına DNS çözümlemesi gerçekleştirir. Bir aktarıcının kullanılabilir bant genişliği olsa bile DNS çözümleyicisi yavaş, engelli veya güvenilmez olduğu için kötü hizmet verebilir.

Aynı çıkış aktarıcısı kurulum rehberi, daha büyük çıkışlarda DNS zaman aşımı davranışının izlenmesini, DNSSEC doğrulaması ve QNAME minimization gibi çözümleyici özelliklerinin değerlendirilmesini öneriyor. Tor adreslerini etkileyen engeller DNS erişilebilirliğini dolaylı biçimde etkileyebildiğinden, çözümleyici adresleri ve giden bağlantı arayüzleri de ilgiyi hak ediyor.

DNS isteğe bağlı bir yan hizmet değil. Çıkış aktarıcısının kullanıcıya dönük güvenilirliğinin bir parçası.

Çıkış politikasında hedef port `53` bağlantılarına izin vermek, çözümleyicinin bu sorumluluğundan ayrı bir konu. Politika, kullanıcıların çıkış üzerinden hangi TCP hedeflerine ulaşabileceğini kontrol eder. Çıkış aktarıcısının çözümleyicisi, Tor istemcileri adına yapılan DNS isteklerini işler.

## Trafiği incelemeyin

Çıkış aktarıcısı işletmek kullanıcı trafiğini gözlemlemeyi veya değiştirmeyi haklı çıkarmaz. Tor'un aktarıcı işletmecilerinden beklentileri açık: ağ trafiğine bakmayın ve değiştirmeyin, kullanıcı veya hedef bilgilerini açığa çıkarmayın, güvenli günlük kaydını etkin tutun ve kullanıcılara zarar verebilecek ayrıntılı istatistikleri yayımlamaktan kaçının.[^operator-expectations]

İzleme; süreç durumu, erişilebilirlik, toplu kapasite ve DNS hataları gibi işletim sorularını yanıtlamalı. Aktarıcının korumak için var olduğu insanların gözetimine dönüşmemeli.

{{< post-figure src="images/posts/running-tor-exit/shinobikenshin-nyx-bandwidth.png" alt="Nyx üzerinde ShinobiKenshin'in toplu bant genişliği, çalışma süresi, konsensüs bayrakları, parmak izi ve çıkış politikası izleniyor." class="post-figure--wide" >}}
Nyx aktarıcının toplu bant genişliğini, çalışma süresini, konsensüs bayraklarını, parmak izini ve yayımlanmış çıkış politikasını gösteriyor. Kullanıcıları ya da hedeflerini belirlemeden işletim görünürlüğü sağlıyor.
{{< /post-figure >}}

## İtibar raporları bağlam gerektiriyor

Herkese açık itibar veritabanları yararlı işletim sinyalleri, ancak kaynak belirleme sistemleri değil. ShinobiKenshin Tor çıkış adresi olan `172.234.92.148` için kaydedilmiş bir AbuseIPDB sonucunda 15 rapor ve yüzde 30 güven puanı vardı. Aynı sonuç, adresin Tor çıkış aktarıcısı olduğunu belirtiyor ve raporlanan eylemin doğrudan adres sahibi ya da sağlayıcısı tarafından gerçekleştirilmediğini açıklıyordu.

{{< post-figure src="images/posts/running-tor-exit/historical-exit-abuseipdb-report.png" alt="172.234.92.148 için AbuseIPDB sonucu, on beş raporu, yüzde otuz güven puanını ve adresin Tor çıkış aktarıcısı olarak tanındığını gösteriyor." >}}
Bir çıkış adresi, birbirinden bağımsız birçok kullanıcı onu paylaştığı için rapor biriktirebilir. Rapor, adresin o andaki gözlemlenen itibarıyla ilgili bir kanıt; aktarıcı ana makinesinin veya işletmecisinin trafik kaynağı olduğuna dair kanıt değil.
{{< /post-figure >}}

Sonuç veritabanları arasında da değişebilir. [`172.234.92.148` için Spamhaus itibar kontrolü](https://check.spamhaus.org/results?query=172.234.92.148) herhangi bir sorun bildirmiyor. Ne temiz sonuç ne de raporlar kümesi kalıcıdır. Listeler değişiyor, veritabanları farklı şeyler ölçüyor ve işletmeci hâlâ ana makinenin sağlığını araştırmalı, adresin herkese açık tek amacının Tor olduğunu doğrulamalı ve şikâyet geldiğinde sağlayıcılara doğru bağlamı iletmeli.

## Yaşam döngüsü ve itibarın zaman almasını bekleyin

Yeni bir çıkış aktarıcısı, uzun süredir çalışan bir tanesiyle aniden eşdeğer hâle gelmez. Kabul edilen bir Tor politikası, kötü amaçlı çıkış aktarıcıları kurmanın maliyetini artırmaya yönelik yapılandırılabilir dört günlük bir hazırlık evresi öneriyor. Kesin teknik uygulamanın ilerideki bir belirtimde açıklanması bekleniyor.[^exit-lifecycle]

Bu da daha genel bir işletim noktasını güçlendiriyor: süreklilik önemli. Kararlı kimlik, öngörülebilir çalışma süresi, doğru iletişim bilgileri ve şeffaf işletim, örnekleri hızla değiştirmekle yeniden üretilemeyecek bir değer oluşturuyor.

## Bu rol, sorumluluğu görünür kılıyor

Çıkış kapasitesi gerekli çünkü herkese açık internete ulaşan devreler bir son atlama noktasına ihtiyaç duyuyor. Onion hizmeti devreleri Tor ağının içinde kalır ve çıkış aktarıcısı kullanmaz. Bu rol tam da kendini ifşa etmek zorunda olmaması gereken kullanıcılar adına dış dünyaya maruz kalma riskini üstlendiği için değerli.

Bu katkının arkasında sağlayıcı onayı, bilinçli politika, güvenilir DNS, şeffaf bildirimler, özenli izleme ve ihtiyaç duyulmadan önce hazırlanmış bir kötüye kullanım süreci olmalı. Yapılandırma satırı bir çıkış aktarıcısı işletmenin en küçük parçası.

## Kaynaklar

[^legal-faq]: Tor Project ve Electronic Frontier Foundation, [“The Legal FAQ for Tor Relay Operators”](https://web.archive.org/web/20260619110525/https://community.torproject.org/relay/community-resources/eff-tor-legal-faq/).
[^exit-setup]: Tor Project, [“Exit Relay Setup”](https://web.archive.org/web/20260520221647/https://community.torproject.org/relay/setup/exit/).
[^operator-expectations]: Tor Project, [“Expectations for Relay Operators”](https://web.archive.org/web/20260529215252/https://community.torproject.org/policies/relays/expectations-for-relay-operators/).
[^exit-lifecycle]: Tor Project, [“Lifecycle of a Tor Exit”](https://web.archive.org/web/20260529215252/https://community.torproject.org/policies/relays/102-tor-exit-lifecycle/).

[shinobi-1aeo]: https://metrics.1aeo.com/relay/64CE119D87F0A28F31D74280FB9675D880CA4BFA/ "1AEO Metrics üzerinde ShinobiKenshin"
[shinobi-tor-metrics]: https://metrics.torproject.org/rs.html#details/64CE119D87F0A28F31D74280FB9675D880CA4BFA "Tor Relay Search üzerinde ShinobiKenshin"
