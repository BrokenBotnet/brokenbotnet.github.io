---
title: "تشغيل عقد Tor على Linux وBSD وSunOS"
seo_title: "التشغيل العملي لعقد Tor على Linux وBSD وSunOS"
date: 2026-04-07
lastmod: 2026-12-18T22:13:00+09:00
description: "كيف أبني Tor وأعيد تشغيله وأستعيده على Debian وAlpine وFreeBSD وOpenBSD وNetBSD وDragonFlyBSD وMidnightBSD وOmniOS."
summary: "بيئة NetBSD معزولة عبر chroot، وجدولا توجيه على MidnightBSD، وفحص أذونات على FreeBSD فشل لأنني كنت أعمل بحساب root."
image: "images/posts/linux-bsd-sunos/cover.jpg"
image_alt: "قطّ أسود ينام فوق ثلاث شاشات تعرض بطريقًا وعفريت BSD وشمسًا مشرقة"
thumbnail: "images/posts/linux-bsd-sunos/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "linux", "BSD", "MidnightBSD", "SunOS", "operations", "self-hosting"]
toc: true
draft: false
---

على FreeBSD أجريت فحصًا للإعدادات بحساب root، فأبلغني Tor أنه لم يستطع الوصول إلى مجلّد بياناته. كان المجلّد ملكًا للمستخدم `_tor` كما أردت تمامًا، لكنني أغفلت حساب الخدمة عند إجراء الفحص.

على NetBSD أعطتني ثلاثة إعدادات للتشغيل نتيجتين مختلفتين. كان الإعداد الأخير يشير إلى 0.4.9.17. لكنّ العملية التي ظلّت تعمل بصورة طبيعية طوال تلك المدّة كانت متأخّرة بإصدارين تصحيحيين.

صرت أدّون هذه الأمور الآن. عندما يظهر إصدار جديد لـ Tor، أحتاج إلى معرفة أيّ ملف تنفيذي يجري تشغيله، وأيّ ملف سيبدأ بعد إعادة الإقلاع، وأين تحفظ العقدة المعنيّة مفاتيحها.

{{< post-figure src="images/posts/linux-bsd-sunos/cover.jpg" alt="قطّ أسود ينام فوق ثلاث شاشات تعرض بطريقًا وعفريت BSD وشمسًا مشرقة" class="post-figure--wide" >}}
القطّ من نصيب MidnightBSD.
{{< /post-figure >}}

## أين أبدأ البحث؟

هذه هي بنيات المجلّدات التي أستخدمها في [Shinobi Relays](https://relays.brokenbotnet.com/). قد يضع البناء من المصدر أو الحزمة أو سكربت البدء المحلي الملفات ذاتها في أماكن مختلفة. وقبل إعادة البناء، أتحقّق من الخدمة العاملة ومجلّد البيانات الفعليّ الخاصّ بها.

| المنصّة | الخدمة | مستخدم Tor | torrc | البيانات / المفاتيح |
| --- | --- | --- | --- | --- |
| Debian | `systemd` | `debian-tor` | `/etc/tor/torrc` | `/var/lib/tor` (`keys/`) |
| Alpine | Docker | `tor` (UID 100) | `/etc/tor/torrc` | `/var/lib/tor` (`keys/`) |
| FreeBSD | `service` / rc.d | `_tor` | `/usr/local/etc/tor/torrc` | `/var/db/tor` |
| OpenBSD | `rcctl` | `_tor` | `/etc/tor/torrc` | `/var/tor` |
| NetBSD | rc.d | `tor` | `/usr/pkg/etc/tor/torrc` | `/var/db/tor`، `/var/chroot/tor/keys` |
| DragonFlyBSD | rc.d | `_tor` | `/usr/local/etc/tor/torrc` | `/var/db/tor` |
| MidnightBSD | rc.d | `tor` | `/usr/local/etc/tor/torrc` | `/var/lib/tor` |
| OmniOS / SunOS | SMF | `tor` | `/usr/local/etc/tor/torrc` | `/var/lib/tor` |
{class="platform-paths-table"}

## Linux · من يملك العملية؟

تعمل عقدي على Debian تحت إدارة `systemd` بحساب `debian-tor`. أما على Alpine فأشغّل [Tor Guard Relay]({{< relref path="posts/tor-relays-project.md" lang="en" >}}) داخل Docker بحساب `tor`. تبدو المسارات متطابقة في الجدول، لكنّ تلك المسارات على Alpine داخل الحاوية.

عندما أستبدل حاوية أتحقّق من وحدة البيانات المركّبة في `/var/lib/tor`. فقد تنشئ حاوية جديدة تعمل بطريقة سليمة تمامًا، لكن بمجلّد بيانات فارغ، هوية جديدة بكلّ سهولة. وهذه طريقة سيّئة لاكتشاف أنك ركّبت وحدة البيانات الخطأ.

على Debian أتحقّق من أمر بدء تشغيل الوحدة ومن الملف التنفيذي المرتبط بمعرّف PID للعملية العاملة. أبني البديل بينما تستمرّ العقدة الحالية في تمرير حركة البيانات. ويمكن لإعادة التشغيل أن تنتظر إلى أن يجتاز الملف التنفيذي الجديد فحص إعداداته.

## FreeBSD · افحص باستخدام المستخدم الصحيح {#freebsd--check-as-the-right-user}

أبلغني مدير الحزم على [ShinobiKaimon](https://metrics.1aeo.com/relay/0EEE0B1EED5E35E1E3F2575CD0AFF160925FA63F/) بأنّ Tor مثبّت عند 0.4.9.11 ولا يمكن ترقيته. وكنت في تلك الأثناء أبني 0.4.9.18 من المصدر. اتّضح معنى العبارتين عندما نظرت إلى الملف التنفيذي الذي تستخدمه خدمة rc.d.

ظهر بعد ذلك خطأ الأذونات الذي ذكرته في مستهلّ المقال. كان تغيير ملكية المجلّد سيعطّل إعدادًا يعمل أصلًا. المقارنة المفيدة كانت بين الوسائط التي أدخلتها يدويًا والوسائط التي تستخدمها الخدمة لاختيار المستخدم `_tor`.

## OpenBSD · عند تغيير الحساب

نسخة OpenBSD التي بنيتها موجودة في `/usr/local/bin` وتقرأ `/etc/tor/torrc`. هنا تتضمّن الإعدادات نفسها `User _tor`. أنفّذ الفحص عبر `doas` وأترك Tor يغيّر المستخدم والمجموعة كما يفعل عند بدء التشغيل. وقد يفشل بدء الفحص بحساب غير مميّز أصلًا أثناء تلك العملية الانتقالية.

أستخدم `rcctl` لإدارة الخدمة. ويوجد ملف PID على هذا الجهاز في `/var/tor`.

## NetBSD · ما الذي سيعود إلى العمل فعلًا؟

يضبط سكربت rc.d في [ShinobiHishoken](https://metrics.1aeo.com/relay/5F926760730D0229C2F2D16D0DE0E8A3C2682ED1/) أمرًا قرب بدايته، ثم يقرأ الإعدادات المحلية ويضبط أمرًا آخر في جزء لاحق. حتى فحص حالة الخدمة لم يتّفق مع العملية العاملة. أوقفت الترقية عند هذه النقطة لأقارن أمر العملية الحيّة بسكربت بدء التشغيل.

لكن التفصيل الأهمّ للتعافي كان `/var/chroot/tor/keys`. كانت النسخة الاحتياطية لـ `/var/db/tor` وحده ستغفل المفاتيح التي أحتاج إليها للاحتفاظ ببصمة Hishoken.

## DragonFlyBSD · استعادة IPv6 بعد إعادة الإقلاع

أستخدم Ravenports لاعتماديات البناء وأصرّف Tor من المصدر. تبدو بنية المجلّدات مألوفة إلى حدّ كبير لمن يعرف FreeBSD. ظهرت الاختلافات عندما حاولت إعادة تشغيل نفق IPv6 عند الإقلاع.

يستخدم أمر التوجيه على هذا المضيف الخيار `-inet6`. أحتفظ بإعداد النفق في سكربت بدء تشغيل مستقلّ وأتحقّق من المسار مرة أخرى بعد إعادة الإقلاع. الواجهة التي فعّلتها يدويًا لا تخبرني إلا بالقليل عمّا سيحدث في المرة التالية التي يقلع فيها الخادم الافتراضي.

## MidnightBSD · جدولا توجيه لـ Kuma {#midnightbsd--two-routing-tables-for-kuma}

كانت [ShinobiKuma](https://metrics.1aeo.com/relay/576E77EE584906041FF504592E5C51EE471707A2/) تعمل سابقًا على Debian. على MidnightBSD أردت أن يستخدم Tor نفق Hurricane Electric مع احتفاظ المضيف بمسارات المزوّد. فوضعتُهما في جدولَي توجيه منفصلين يسمّيان FIB على هذا النظام.

| جدول التوجيه | ما أستخدمه من أجله |
| --- | --- |
| FIB 0 | المسارات الافتراضية العادية لـ IPv4 وIPv6 على المضيف |
| FIB 1 | جدول التوجيه الذي جرى اختياره لـ Tor، بما فيه نفق IPv6 |

بعد الترقية أتحقّق من FIB الذي تستخدمه **عملية Tor العاملة**. استخدام ping من الصدفة التي سجّلت الدخول إليها سيختبر المسار الافتراضي للمضيف.

لم يجد `mport` أيّ تحديث لحزمة 0.4.9.18. ومع ذلك احتاج بنائي من المصدر إلى تحديد بادئة OpenSSL صراحةً لأنني طلبت الربط الثابت مع OpenSSL. وبعد نجاح البناء، عجزت فحوص الحالة الأولى عقب إعادة التشغيل عن تأكيد العملية الجديدة. ثمّ ظهرت تحت الحساب `tor` مع مقبس استماع لكلّ عنوان. أبقيت ملفّ الخدمة السابق إلى أن تحقّقت من العملية الجديدة ومساراتها.

## OmniOS · اتبع خدمة SMF

على [ShinobiShishi](https://metrics.1aeo.com/relay/A24D263E817AA29F4E1F210AC519EF590DB443CD/) أبدأ بأمرين.

```sh
svcs -p svc:/network/tor:default
svcprop -p start/exec svc:/network/tor:default
```

يعرض الأول حالة الخدمة ومعرّف PID. ويخبرني الثاني بالأمر الذي ضُبطت آلية إدارة الخدمات (Service Management Facility) لتشغيله. ويخبرني تنفيذ `tor --version` على ذلك المسار بما يوجد على القرص. إذا كنت قد استبدلت الملف للتوّ، فما زلت بحاجة إلى معرفة متى بدأت العملية وما الذي سجّلته عند بدء التشغيل.

وأحتفظ أيضًا بملاحظات عن `gtar` و`gmake` ومسارات البحث عن المكتبات لهذا البناء. توفّر عليّ عناء اكتشافها مجدّدًا كلّما جلست أمام صدفة illumos.

## ما أتحقّق منه خارج Tor

أفصل أعمال الإدارة عن الحساب الذي يشغّل Tor. على أجهزة Alpine يتولّى المضيف SSH وجدار الحماية، ولا تحتاج الحاوية إلى صلاحية كتابة إلا في ملفات تشغيلها وسجلّاتها وبياناتها. تغيير ربط المنافذ في Docker سبب يدعوني إلى فحص المضيف من الخارج مرة أخرى.

لترشيح الحزم أستخدم PF على FreeBSD وDragonFlyBSD وOpenBSD، وNPF على NetBSD، وIPFilter على OmniOS. أتحقّق من جانب IPv6 بصورة منفصلة. القاعدة العاملة لـ IPv4 لا تخبرني بأيّ شيء عن الخدمات التي يمكن الوصول إليها عبر IPv6.

## ما أحتفظ به مع النسخ الاحتياطية

أسجّل البصمة السابقة وتعريف الخدمة وموقع مفاتيح الهوية والعائلة وكيفيّة إعادة الملف التنفيذي السابق. النسخ الاحتياطية مشفّرة ومحفوظة خارج العقدة. أتحقّق من المجموع الاختباري الموقّع للمصدر وأبني الإصدار قبل فترة الصيانة كلّما أمكن. وأوقف العملية القديمة قبل نقل الهوية إلى تثبيت آخر.

بعد ذلك أتحقّق من التهيئة الأولية وأنشئ اتصال Tor عبر كلّ عنوان مُعلَن وأقارن البصمة. أبحث عن الواصف الجديد في أدلّة الشبكة وأعيد التحقّق بعد إعادة الإقلاع. يتولّى [بوت تحديث المصدر]({{< relref path="posts/tor-source-update.md" lang="ar" >}}) المرجع المثبّت لمصدر مشروع الحاوية، لكنني ما زلت أنفّذ الترقيات الأصلية على المضيفات بصورة مستقلة.

## كيف تغيّر الأسطول؟ {#how-the-fleet-has-changed}

احتفظت بهاتين اللقطتين من يوليو 2026 لأنّ ستة أنظمة تشغيل كانت تبدو عددًا كبيرًا آنذاك. ومع كلّ إعادة بناء أقدّر أكثر نصيحة مشروع Tor باختيار نظام أعرف كيفية التعامل معه.[^tor-platform-diversity]

<div class="post-figure-pair">
{{< post-figure src="images/posts/linux-bsd-sunos/aroi-champion-rankings.png" alt="تصنيفات AROI Champion Rankings تعرض ثمانية مراكز لـ relays.brokenbotnet.com، منها المركز الأول في Diversity All-Rounder وOS Polyglot" >}}
ثمانية مراكز في AROI Champion لـ relays.brokenbotnet.com، بما فيها المركز الأول للتنوّع الإجمالي واتّساع نطاق أنظمة التشغيل.
{{< /post-figure >}}
{{< post-figure src="images/posts/linux-bsd-sunos/aroi-os-polyglot-ranking.png" alt="جدول AROI OS Polyglots يضع relays.brokenbotnet.com في المركز الأول بستّة أنظمة تشغيل مختلفة" >}}
يضع تصنيف OS Polyglots موقع relays.brokenbotnet.com في المرتبة الأولى من حيث اتّساع نطاق المنصّات في هذه اللقطة.
{{< /post-figure >}}
</div>

بحلول 13 ديسمبر كانت [صفحة المشغّل على 1AEO](https://web.archive.org/web/20261213062956/https://metrics.1aeo.com/relays.brokenbotnet.com/) تحصي عشرة أنظمة تشغيل. كتبت عن [كيف تمكّنت من تشغيل Tor على Haiku وGNU/Hurd وSerenityOS]({{< relref path="posts/haiku-hurd-serenity.md" lang="ar" >}})، بما في ذلك المرّة التي أنهى فيها Tor الاختبار بينما لم أستطع الوصول إلى النظام الضيف.

في 18 ديسمبر 2026 أحصت [جداول 1AEO](https://metrics.1aeo.com/misc/aroi-leaderboards#platform_breadth) خمسة عشر اسمًا لمنصّات Tor. ويرجع الفرق إلى [الأسماء الخمسة على بطاقات العقد]({{< relref path="posts/shinobi-utsusemi.md" lang="en" >}}#the-other-four-icons). وعند الترقية ما زلت أحتفظ بملاحظات خاصّة بعشرة أنظمة تشغيل.

{{< post-figure src="images/posts/linux-bsd-sunos/os-polyglots-2026-12-18.png" alt="OS Polyglots بتاريخ 18 ديسمبر 2026. تحتلّ Shinobi Relays المركز الأول بـ15 اسم منصّة وسعة عرض نطاق ترددي تبلغ 236.8 Mbit/s." class="post-figure--terminal" >}}
OS Polyglots، 18 ديسمبر 2026. أعلنت ثلاث من العقد العامة السبع عشرة عن Linux، فيما أعلنت كلّ واحدة من الأربع عشرة الأخرى عن اسم منصّة مختلف.
{{< /post-figure >}}

{{< post-figure src="images/posts/linux-bsd-sunos/non-linux-powerhouses-2026-12-18.png" alt="Non-Linux Powerhouses بتاريخ 18 ديسمبر 2026. احتلّت Shinobi Relays المركز الثالث بأربعة عشر مدخلًا مصنّفًا غير Linux." class="post-figure--terminal" >}}
يعرض الصفّان الثالث والرابع العدد 14. يحصي هذا الجدول العقد، بخلاف الجدول السابق الذي يحصي الأسماء المختلفة.
{{< /post-figure >}}

{{< post-figure src="images/posts/linux-bsd-sunos/diversity-2026-12-18.png" alt="Diversity All-Rounders بتاريخ 18 ديسمبر 2026. المركز الأول بـ88 نقطة و16 بلدًا و15 اسم منصّة و12 نظامًا مستقلًا و17 عقدة." class="post-figure--terminal" >}}
ظلّ [مقياس التنوّع]({{< relref path="posts/diversity-first.md" lang="ar" >}}) عند 88 من 100. كانت العقد ما زالت موزّعة على البلدان الستة عشر والأنظمة المستقلّة الاثني عشر نفسها.
{{< /post-figure >}}

## المراجع

[^tor-platform-diversity]: مشروع Tor، [«اعتبارات تقنية: اختيار نظام التشغيل»](https://web.archive.org/web/20260520034931/https://community.torproject.org/relay/technical-considerations/).

- مشروع Tor، [«كيف تتحقّق من الشيفرة المصدرية لـ Tor»](https://web.archive.org/web/20260611184227/https://support.torproject.org/little-t-tor/getting-started/verifying/#bsd-linux)
- مشروع Tor، [«التوقّعات من مشغّلي العقد»](https://web.archive.org/web/20260529215252/https://community.torproject.org/policies/relays/expectations-for-relay-operators/)
