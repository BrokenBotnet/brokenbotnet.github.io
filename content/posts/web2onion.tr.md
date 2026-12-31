---
title: "Web2Onion-dev/beta'yı geliştirmek: Onion yansımalarını dağıtım olarak ele almak"
seo_title: "Web2Onion-dev/beta: Güvenilir statik onion yansımaları geliştirmek"
date: 2026-08-10
lastmod: 2026-08-10
description: "Web2Onion-dev/beta'yı neden geliştirdiğim, statik onion yansımalarım için ne yaptığı, sırada neleri test ettiğim ve kaynak kodunun şimdilik neden özel kaldığı."
summary: "Statik siteyi Tor üzerinden sunmak kolay tarafı. Onion yansımasını eşitlenmiş, doğrulanabilir, kurtarılabilir ve işletmecinin kontrolü altında tutmak Web2Onion-dev/beta'nın çözmek istediği sorun."
image: "images/posts/web2onion/cover.jpg"
image_alt: "Güneş ışığı altındaki minyatür pagoda, pirinç aynada hilalin altında görünüyor."
thumbnail: "images/posts/web2onion/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "onion-service", "operations", "automation", "self-hosting", "privacy"]
toc: true
draft: false
---

Statik bir web sitesini Tor üzerinden sunmak kolay. Yansımasını bir altyapı olarak işletmek ise öyle değil.

Bir onion hizmeti çevrimiçi olup yanlış derlemeyi sunuyor olabilir. Dağıtım tamamlanmış ama oluşturulan çıktıda eski clearnet URL'leri kalmış olabilir. Herkese açık sitede bir kaynak güncellemesi başarıyla tamamlanırken onion tarafı eskide kalabilir. Önceki sürüm belirlenemiyor ve ona güvenilemiyorsa geri alma yararlı değil.

Bu sorunların sonucunda `Web2Onion-dev/beta` ortaya çıktı.

Kendi statik onion yansımalarımda şu anda kullandığım özel araçlar bütünü. Amaç yalnızca bir web sitesini bir `.onion` adresinin arkasına kopyalamak değil. Onion derlemesinin bilinen kaynak durumundan gelmesini, yalnızca istediğim dönüşümleri yapmasını, eksiksiz bir sürüm olarak etkinleşmesini ve bir sorun olduğunda ne olduğunu anlayabilmek için yeterince kanıt bırakmasını istiyorum.

{{< post-figure src="images/posts/web2onion/cover.jpg" alt="Güneş ışığı altındaki minyatür pagoda, pirinç aynada hilalin altında görünüyor." class="post-figure--wide" >}}
Web2Onion-dev/beta onion yansımasını kendi başına kontrollü bir dağıtım olarak görüyor: kaynak, derleme, doğrulama, etkinleştirme ve kurtarma büyük bir kopyalama işleminden ibaret olmak yerine ayrı adımlar.
{{< /post-figure >}}

## Yansıma ayrı bir derlemedir

İlk önemli ayrım, onion yansımasının mutlaka diğer ana makine adı üzerinden sunulan clearnet derlemesi olmadığı.

Broken Botnet'te ana site, aktarıcı sitesi, Tor Project hizmetleri, arşivler, anahtarlar, imzalı beyanlar, normal sayfalar ve JavaScript kullanmayan sayfalar arasında bağlantılar var. Bazılarının onion karşılıkları olmalı. Bazıları ise oluşturuldukları gibi kalmalı.

Yani onion için yapılan dönüşüme bağlam gerekiyor.

Oluşturulan sayfa içeriğindeki sıradan bir URL geçerli bir dönüşüm hedefi olabilir. İmzalı bir beyanda yer alan aynı baytlar ise farklı. Değiştirmek yansımayı iyileştirmez, imzalı ürünü bozar.

Bu yüzden `Web2Onion-dev/beta`, derleme sırasındaki onion dönüşümlerini istek sırasında yapılan sunumdan, dönüşüm politikasını da dağıtım motorunun kendisinden ayrı tutuyor.

Benim için bu sınır, görünen her clearnet URL'sini değiştirmekten daha önemli.

Amaç, farkları bilerek yapılmış ve açıklanabilir olan bir onion derlemesi.

## Derleme bir sürüme dönüşmeli

Üretim ortamının web sunucusunun altında yavaş yavaş değişen bir dizin olmasını da istemiyordum.

Web2Onion dağıtımı bir sürüm oluşturuyor, doğruluyor ve ancak sonra güncel sürüm olarak etkinleştiriyor. Önceki sürümün üzerine yenisi yazılmıyor; kurtarma noktası olarak kullanılabilir durumda kalıyor.

Böylece birkaç soruyu yanıtlamak kolaylaşıyor:

- Sunulan içerik hangi kaynak durumundan üretildi?
- Onion'a özgü derleme tamamlandı mı?
- Hangi sürüm etkin?
- Hâlâ kullanılabilecek eski bir sürüm var mı?
- Dağıtım sonrası doğrulama başarısız olursa önceki bilinen durum geri yüklenebilir mi?

Dolayısıyla geri alma, daha önce derlenmiş uygun bir sürümü etkinleştirmek demek. Dünün sitesini yeniden derleyip sonucun eşdeğer olmasını ummak değil.

Onion kimliği bu yaşam döngüsünün dışında. Dağıtım, budama, geri alma, güncellemeler ve bakım işlemleri onun yerine özensizce yenisini koyamıyor ya da onu silemiyor.

Web sitesinin sürümünden vazgeçilebilir. Onion kimliğinden değil.

## Eşitleme dağıtım değildir

Bir başka sınır, yeni kaynağı almak ile üretimi değiştirmek arasındaki fark.

`Web2Onion-dev/beta` sorumlu olduğu kaynak depolarını eşitleyebiliyor, etkin sürümle karşılaştırabiliyor ve hiçbir şey yapmaya gerek olmadığına karar verebiliyor.

İşlem yapmadan biten bu durum önemli.

Kaynak durumu üretimle zaten eşleşiyorsa otomatik uzlaştırma bunu belirtip durabilmeli. Zamanlanmış bir işin varlığı yeni bir sürüm oluşturmak için gerekçe değil.

Bir şey değiştiğinde de eşitleme, yansımanın sağlıklı olduğunun kanıtına dönüşmüyor. Ortaya çıkan derlemenin kendi doğrulaması, etkinleştirme, rota testleri ve kurtarma yolu var.

Aktarıcı izlemesi hakkında yazdığım sorunla aynı: Bir katmanın başarısı üstündeki her katmanın kanıtı olarak sunulmamalı.

## Otomasyonun duracağı bir yer olmalı

Yansımaların, her seferinde elle yeniden derlemem gerekmeden kaynak değişikliklerini izlemesini istiyorum. Ancak bu kolaylığın bir GitHub iş akışını sunucu üzerinde sınırsız yetkiye dönüştürmesini istemiyorum.

Broken Botnet'in herkese açık dağıtım iş akışı bu ayrımın bir kısmını gösteriyor.

Normal GitHub Pages dağıtımından sonra bağımsız bir [**Request onion mirror rebuild**](https://github.com/BrokenBotnet/brokenbotnet.github.io/blob/9303b540d9abe7c29560659fb117256fe8f79951/.github/workflows/deploy.yml#L94) işi var.[^deploy-handoff]

Sözcük seçimi kasıtlı: **request**, yani istekte bulunmak.

Herkese açık depo kaynak dağıtımının tamamlandığını söyleyebilir, özel Web2Onion tarafından onion yansımalarının uzlaştırılmasını isteyebilir. Üretim ortamında doğrudan değişiklik yapılacağını varsayamaz.

Özel tarafta hâlâ kendi doğrulaması ve işletmeci kontrollü geçiş noktaları var. Kaynağın zaten güncel olduğunu belirleyebilir, sistem bilerek dondurulduğunda işi reddedebilir ya da beklediği durum kanıtlanamadığında durabilir.

Otomasyon tekrarları ortadan kaldırmalı. Belirsizliğin işletmecinin sorumluluğuna geçtiği sınırı ortadan kaldırmamalı.

## Beta sürümünün bıraktığı herkese açık izler

`Web2Onion-dev/beta` özel, fakat varlığının gizli olması amaçlanmıyor.

Broken Botnet'in açık deposunda şimdiden birkaç iz var.

Commit [`fe2ba7a`](https://github.com/BrokenBotnet/brokenbotnet.github.io/commit/fe2ba7a674c525962f878a02df2f4d96ae5725b7), kontrollü bir dağıtım ve geri alma provası sırasında küçük bir `WEB2ONION-PHASE11G.md` işaret dosyası ekledi.[^phase11g]

Herkese açık dağıtım iş akışı yukarıda anlatılan onion yeniden derleme isteğini içeriyor.

9 Ağustos 2026'ya ait [ilgili GitHub Actions işi](https://github.com/BrokenBotnet/brokenbotnet.github.io/actions/runs/31334576861/job/93298293665) `Request onion mirror rebuild` adımının başarılı olduğunu gösteriyor.[^onion-job]

Bu sonucun kapsamı dar.

Sürecin herkese açık tarafının başarıyla yeniden derleme talep ettiğini kanıtlıyor. Özel depoyu açığa çıkarmıyor; sonraki sunucu tarafı dağıtımının, doğrulamasının ve rota kontrolünün tamamlandığını da tek başına kanıtlamıyor.

Özel dağıtım kayıtları sistemin o tarafını kapsıyor. Ana makine yapılandırmasını, yetkilendirme ayrıntılarını, kimlikleri, güven malzemesini ve projeyle ilgili bir yazıyı üretim sınırının dokümantasyonuna dönüştürebilecek diğer bilgileri bilerek yayımlamıyorum.

`Web2Onion-dev/beta`'nın var olduğunu ve gerçek altyapı üzerinde denendiğini gösterecek yeterince açık kanıt var.

Şimdilik bu yeterli.

## Kurtarma tasarımın bir parçası

Başarılı dağıtımlar kolay testler.

`Web2Onion-dev/beta` içindeki çalışmaların çoğu bir işlem kesildiğinde, eski kaldığında, hâlihazırda çalıştırılıyor olduğunda, kısmen değiştiğinde veya düpedüz yanlış olduğunda ne olacağı üzerine yoğunlaştı.

Bu nedenle proje dağıtım doğrulaması ve geri alma işlemlerini birbirine yakın tutuyor. Sürümleri saklamak yalnızca disk alanı meselesi değil. Eski sürümler yok olmadan önce onları sonra yeniden oluşturmama bağlı olmayan bir kurtarma yolu istiyorum.

Bakım modu da sınırın başka bir parçası.

Sistemi incelerken ya da değiştirirken otomatik dağıtım ve güncellemelerin durmasını istediğim zamanlar oluyor. Bakım durumu bu değişiklik yollarının tümünü tek yerden dondurmamı ve daha sonra yalnızca çalışma başlamadan önce etkin olan çalışma zamanı durumunu geri yüklememi sağlıyor.

Bir onion yansıması dağıtmaktan daha az heyecan verici geliyor.

Aynı zamanda daha fazla güvendiğim kısım da bu.

Otomatik bir sistemi, durma koşulları başarı yolu kadar özenle tasarlandığında anlamak en kolay.

## Neden hâlâ kapalı kaynak?

Özel depo bir güvenlik kontrolü değil.

`Web2Onion-dev/beta`'nın, nasıl çalıştığını kimsenin bilmemesine dayanmasını istemiyorum. Kimlik doğrulama, doğrulama, kısıtlanan girdiler, sürüm kimliği, geri alma sınırları, dosya sistemi izinleri ve işletmeci kontrolü kendi başlarına ayakta durmak zorunda.

Kaynağı özel tutuyorum çünkü projeyi hâlâ geliştirilmekte olan bir beta sistem olarak görüyorum.

Gerçek kullanım tasarımı şimdiden birkaç kez değiştirdi. Tek başına işlem olarak doğru görünen bazı şeyler, dağıtım, saklama, bakım, güncelleme, doğrulama ve kurtarma gerçek bir ana makinede birleştiğinde farklı davrandı.

Başka işletmecilerin güvenip kullanacağı bir şey olarak sunmadan önce kendi işlettiğim altyapıda test etmemin sebebi tam da bu.

Ayrıca yeniden kullanılabilir Web2Onion motoruyla, kendi ortamım arasında hâlâ fark var.

Bugün proje gerçekte kullandığım kaynak ve dağıtım modelini biliyor. Siteye özgü URL politikasını yazılımdan ayırdım ama genel çoklu site işletimi hâlâ sonraki işler arasında.

Bu sınırı genel bir yapılandırma dosyasının gerisine gizleyip projeyi bitti ilan etmektense açık tutmayı tercih ederim.

Kaynağı yayımlamak farklı bir taahhüt daha doğuruyor. Başka insanlar bir arayüzü temel alarak üretim otomasyonu geliştirdiklerinde o arayüzü değiştirmek onlar için de işletim sorunu hâline geliyor.

Bunu rahatlıkla yapabilmeden önce, sıkıcı kısımların gerçekten sıkıcı kalmalarını istiyorum:

1. Kurulum ve kaldırma.
2. Yükseltmeler.
3. Yeniden başlatmalar.
4. Başarısız olmuş ve kesintiye uğramış dağıtımlar.
5. Sürümlerin saklanması.
6. Geri alma.
7. Tanılama.
8. Kanıtların saklanması.
9. Yapılandırma değişiklikleri.
10. Yukarıdakilerin hepsi değiştikten sonra hâlâ kodla eşleşen dokümantasyon.

Deponun herkese açık hâle gelmesi, bu sorulara yanıt verilmeye başlandığı an olmamalı.

## Sırada ne var?

Yakın vadeli işler ağırlıklı olarak mevcut sistemi incelemenin kolaylaşması ve yanlış anlaşılmasının zorlaşmasıyla ilgili.

Daha iyi dağıtım ve güncelleme geçmişi, daha anlaşılır saklanmış kanıt, salt okunur komutlar için daha çok makine tarafından okunabilir çıktı ve yalnızca mutlu yolu kanıtlamak yerine kasıtlı olarak kurtarma yollarını kesintiye uğratan daha fazla test istiyorum.

Yeniden başlatma testleri de önemli. Bir sistem aylar boyunca kusursuz davranabilir ama yeniden başlattıktan sonra nelerin kalıcı olduğuna ilişkin varsayımları yanlış olabilir.

Sonrası için daha geniş yönler de şimdiden aklımda. Mevcut sitelerin ötesindeki siteler için genel tanımlar, çoklu ana makine veya kanarya usulü dağıtım, mevcut GitHub modelinin ötesindeki kaynaklar, daha temiz dış bildirim kancaları ve nihayet daha iyi çoğaltma ile ilk kurulum desteği.

Bunlar sonraki katmanlar.

Tek bir sunucunun doğru şekilde arızalanacağına güvenmeden on sunucuyu orkestre etme sorununu çözmek istemiyorum.

Bazı şeyler de kasıtlı olarak işletmeci kontrolünde kalıyor. Onion kimliği değişiklikleri, özel anahtarların işlenmesi, korunan kanıtların son temizliği, güvenlik temeli onayı ve üretimde geri alınacak sürümün seçimi, otomasyonun öylesine vermesini istediğim kararlar değil.

Daha çok otomasyon her zaman daha iyi otomasyon değildir.

## Web2Onion-dev/beta'nın neye dönüşmesini istiyorum?

`Web2Onion-dev/beta`'nın zekice bir şey olmasını istemiyorum.

Sıkıcı bir altyapıya dönüşmesini istiyorum.

Kaynak değişikliği olur. Onion tarafı bunu fark eder. Hiçbir şey değişmemişse hiçbir şey dağıtılmaz. Bir şey değişmişse bilinen kaynak durumundan yeni onion derlemesi oluşturulur. Dönüşümler açıklanabilir. Sürüm etkinleştirmeden önce ve sonra kontrol edilir. Önceki durum kurtarılabilir kalır. Onion kimliği olası hasar alanının dışında tutulur.

Sistem güvenle devam edebileceğini yeterince kanıtlayamazsa da durur.

Şu anda test ettiğim proje bu.

`Web2Onion-dev/beta` onion yansımalarımın arkasında zaten gerçek iş yapıyor, ama beta etiketinin bir sebebi var. Bir şeyi erken yayımlayıp sınırlarını benim yerime diğer işletmecilerin keşfetmesini beklemektense o sınırları gizli ortamda sıkılaştırmaya devam etmeyi tercih ederim.

## Kaynaklar

[^phase11g]: Broken Botnet, [`fe2ba7a`: Web2Onion Phase 11G deployment proof](https://github.com/BrokenBotnet/brokenbotnet.github.io/commit/fe2ba7a674c525962f878a02df2f4d96ae5725b7).

[^deploy-handoff]: Broken Botnet, [`deploy.yml`: Request onion mirror rebuild](https://github.com/BrokenBotnet/brokenbotnet.github.io/blob/9303b540d9abe7c29560659fb117256fe8f79951/.github/workflows/deploy.yml#L94).

[^onion-job]: Broken Botnet, [GitHub Actions job `93298293665`](https://github.com/BrokenBotnet/brokenbotnet.github.io/actions/runs/31334576861/job/93298293665).
