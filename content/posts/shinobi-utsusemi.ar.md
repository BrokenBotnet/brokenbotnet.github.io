---
title: "ShinobiUtsusemi وصرّار القيقب"
seo_title: "ShinobiUtsusemi، وقشرة حشرة الزيز، وعقدة Tor"
date: 2026-12-18T17:35:00+09:00
lastmod: 2026-12-19T09:49:23+09:00
description: "حكاية ShinobiUtsusemi، من ثوب صيفيّ في حكاية غينجي إلى حشرة زيز ذهبية صغيرة على بطاقة عقدة ShinobiKaede."
summary: "قبل ألف عام تركت Utsusemi ثوبًا صيفيًا وراءها. وفي صباح الجمعة ظهر اسمها في واصف Tor."
image: "images/posts/shinobi-platforms/cover.png"
image_alt: "حشرة زيز ذهبية بجوار قشرتها الفارغة على شاشة CRT تعرض بصلة مضيئة، وتحيط بها أوراق قيقب حمراء"
thumbnail: "images/posts/shinobi-platforms/cover.png"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "Shinobi", "operations"]
toc: true
draft: false
---

أصغر تفصيل في [بطاقة عقدة ShinobiKaede](https://relays.brokenbotnet.com/#B05A4E4A) ربما يستحقّ أطول شرح: حشرة الزيز الذهبية الصغيرة بجوار اسم **ShinobiUtsusemi**.

كلمة Kaede (楓) تعني القيقب. إذا أمعنت النظر في جذع شجرة خلال الصيف، فقد تجد قشرة بنّية جافّة لا تزال متشبثة بلحائها، وفي ظهرها شقّ طوليّ. وقد تكون حشرة الزيز التي خرجت منها تُحدث ضجّة هائلة على شجرة تبعد ثلاث شجرات من هناك.

ومن الكلمات اليابانية التي تسمّي هذه القشرة الفارغة [*utsusemi* (空蝉)](https://kotobank.jp/word/%E7%A9%BA%E8%9D%89-440813).

{{< post-figure src="images/posts/shinobi-platforms/cover.png" alt="حشرة زيز ذهبية وقشرتها الفارغة على شاشة قديمة تحيط بها أوراق القيقب" class="post-figure--wide" >}}
قيقبٌ لـ Kaede وقشرةٌ لـ Utsusemi.
{{< /post-figure >}}

## الثوب الصيفيّ

في مطلع القرن الحادي عشر، كانت موراساكي شيكيبو تكتب [*حكاية غينجي*](https://afe.easia.columbia.edu/special/japan_600ce_genji.htm) في البلاط الإمبراطوري الياباني. ويحمل الفصل الثالث اسم *Utsusemi*.

في أحد المشاهد يدخل غينجي غرفة امرأة ليلًا. تنسلّ المرأة وتترك وراءها ثوبًا صيفيًا رقيقًا. وفي ما بعد يكتب غينجي قصيدة يشبّه فيها هذا الثوب بالقشرة التي تخلّفها حشرة الزيز عند انسلاخها.

يعجبني أننا ما زلنا نعرفها حتى اليوم بالشيء الوحيد الذي تركته وراءها.

إن كان لديك متّسع من الوقت، فألقِ نظرة على [طبعة إيبينا ماساو الخشبية لهذا الفصل](https://allenartcollection.oberlin.edu/objects/37750/the-shell-of-the-locust-utsusemi-from-the-tale-of-genji). اختار الفنّان لحظة أسبق من الحكاية، عندما كانت Utsusemi منشغلة بلعب الغو وغينجي يتلصّص على المباراة.

## نظام BSD صغير خاصّ بي

**ShinobiUtsusemi هو تصوّري الخاصّ لتوزيعة BSD خفيفة تركّز على الأمان ومخصّصة لعقد Tor.** صمّمتها بما يتلاءم مع أصغر الخوادم الافتراضية التي أستأجرها. أردت نسخ بناء خاصّة وأدوات إدارة مغلقة المصدر من تطويري، مع حرية مواصلة بناء Tor مباشرةً من مصدره الأصلي.

*إذا تمكّن شخص ما من الوصول إلى الحساب الذي يشغّل Tor، فما الذي يستطيع تغييره قبل أن ألاحظ؟*

هو السؤال الذي حدّد الإعدادات الافتراضية. في تصميمي، يستطيع Tor الكتابة في مجلد بياناته، وقراءة ملف إعداداته وتشغيل ملفّه التنفيذي، لكنّ لا سبب يدعوه إلى تعديل أيٍّ من الأخيرين. ليس للحساب صدفة دخول، ولا صلاحية في تحديد النظام الذي سيقلع عند التشغيل التالي.

<figure class="post-figure">
  <div class="boot-sketch">
    <div class="boot-sketch__title">ShinobiUtsusemi <span>تصميم الإقلاع</span></div>
    <div class="boot-sketch__slots">
      <div><b>A</b><strong>آخر صورة سليمة</strong>BSD وTor للقراءة فقط</div>
      <div><b>B</b><strong>تحديث موقّع</strong>BSD وTor للقراءة فقط</div>
    </div>
    <div class="boot-sketch__check">
      <strong>قبل بدء تشغيل Tor</strong>
      تحقّق من توقيع الصورة ثم من وحدة البيانات وهوية العقدة.
      <span>التوقّف عند الفشل</span>
    </div>
    <div class="boot-sketch__account">
      <strong>Tor · حساب مخصّص</strong>
      <div><b>للقراءة فقط</b>الملف التنفيذي والإعدادات</div>
      <div><b>للقراءة والكتابة</b>مفاتيح العقدة وحالتها</div>
    </div>
  </div>
  <figcaption>يمكن إقلاع العقدة من أيٍّ من الصورتين. المفاتيح على وحدة منفصلة، فلا تتغيّر عند تبديل الصورة.</figcaption>
</figure>

سأبني الصورة وأوقّعها خارج العقدة، ليظلّ المصرّف ومفتاح التوقيع بعيدَين عن الخادم الافتراضي. بينما تعمل الصورة A، تكتب أداة تحديث منفصلة الصورة B. يجرّب محمّل الإقلاع الصورة B مرة واحدة. وما لم يؤكّد النظام الجديد نجاح الإقلاع، يعود الإقلاع التالي إلى A.

الأمر المحيّر هو ما يحدث عندما يقلع الجهاز بلا أيّ مشكلات، لكن وحدة البيانات تكون مفقودة. هذه أول حالة سأختبرها. أريد أن أتمكّن من تسجيل الدخول وإصلاح عملية تركيب الوحدة في حين يبقى Tor متوقّفًا. وآخر ما أودّ رؤيته في الثالثة فجرًا هو كلمة «Running» خضراء جميلة بجوار بصمة خاطئة.

ولهذا التصميم حدود أيضًا. فما زال Tor بحاجة إلى الوصول إلى المفاتيح التي يستخدمها في عمله، وإعادة إقلاع الصورة A لن تعيد السرّية إلى مفتاح نُسخ من قبل.

## صباح الجمعة على Kaede

ظهر اسم Utsusemi في واصف Tor الخاص بـ Kaede يوم الجمعة. وهكذا وفّر القيقب مكانًا تستقرّ عليه حشرة الزيز.

في 18 ديسمبر اجتازت [ShinobiKaede](https://metrics.1aeo.com/relay/B05A4E4AEB2E5AD92CF882D57162F9EDAAA51815/) اختبارات قابلية الوصول عبر IPv4 وIPv6. وبعد ثانية واحدة اكتمل بدء تشغيل Tor. وفي الساعة 05:15 بالتوقيت العالمي المنسّق كان [واصف الخادم](https://spec.torproject.org/dir-spec/server-descriptor-format.html) يحتوي على السطر الذي كنت أنتظره.

`platform Tor 0.4.9.18 on ShinobiUtsusemi`

بحثت عن البصمة نفسها في [Onionoo](https://metrics.torproject.org/onionoo.html). وهذه خلاصة الاستعلام.

```bash
fp=B05A4E4AEB2E5AD92CF882D57162F9EDAAA51815
curl -fsS "https://onionoo.torproject.org/details?lookup=$fp" |
  jq '{relays_published, platform: .relays[0].platform}'
```

```json
{
  "relays_published": "2026-12-18 04:00:00",
  "platform": "Tor 0.4.9.18 on Linux"
}
```

لا أثر لحشرة الزيز. ثم انتبهت إلى التوقيت. كانت لقطة 04:00 UTC قد مضى عليها أكثر من ساعة عندما نشرت Kaede واصفها. وهذا ما أظهرته لقطة 06:00 UTC.

```json
{
  "relays_published": "2026-12-18 06:00:00",
  "platform": "Tor 0.4.9.18 on ShinobiUtsusemi"
}
```

في المرّة المقبلة سأتحقّق من الأرقام الأربعة على الساعة قبل أرقام البصمة الأربعين xD

## الأيقونات الأربع الأخرى {#the-other-four-icons}

احتفظت Kaede باسمها المستعار وبصمتها. ويمكنك الآن الوصول مباشرة إلى بطاقتها باستخدام المحارف الثمانية الأولى من البصمة. وأضفت أربعة رموز أخرى إلى جانب الزيز.

تشكّل [Busouge](https://relays.brokenbotnet.com/#CA7E23C4) و[Houou](https://relays.brokenbotnet.com/#7E87EC2F) ثنائيًا مثيرًا للاهتمام. يستخدم كلّ من [QNX](https://qnx.software/en) و[Redox](https://www.redox-os.org/) نواة مصغّرة: ينتمي الأول إلى عالم أنظمة الزمن الحقيقي، والثاني نظام شبيه بـ Unix مكتوب بلغة Rust.

ترمز المعيّنة على [Hasu](https://relays.brokenbotnet.com/#586AD06C) إلى [Apache NuttX](https://nuttx.apache.org/)، وهو نظام تشغيل آنيّ للأجهزة المضمّنة. أما القطّ على [Washi](https://relays.brokenbotnet.com/#9F085BE2) فيرمز إلى [Sortix](https://sortix.org/). وأكثر ما يعجبني في Sortix أنّ الموقع الإلكتروني للمشروع نفسه يعمل على Sortix.

## تشغيل Kaede دون صلاحيات root

ذات مرّة، نفّذت فحص إعدادات Tor على [FreeBSD]({{< relref path="posts/linux-bsd-sunos.md" lang="en" >}}#freebsd--check-as-the-right-user) بالحساب root، فظهر تحذير يتعلّق بمجلّد البيانات. كان المجلّد ملكًا لـ `_tor` تمامًا كما ينبغي، والمشكلة أنّني استخدمت الحساب الخطأ للفحص.

على Kaede يُنفّذ الحساب غير المميّز نفسه الأمر `tor --verify-config` ويشغّل العقدة. وتحقّقت أيضًا من تفعيل [no new privileges](https://www.kernel.org/doc/html/latest/userspace-api/no_new_privs.html)، فإذا شغّل Tor برنامجًا آخر، فلن يستطيع بتّ setuid أو صلاحيات الملفات منحه امتيازات إضافية.

قارنت المجاميع الاختبارية لملف Tor التنفيذي وملفّ الإعدادات وملفّ البصمة قبل إعادة تشغيل الجمعة وبعدها. تطابقت القيم الثلاث. واجتاز منفذا ORPort اختباراتهما الذاتية في الساعة 05:15:34 UTC.

## أين ظهرت حشرة الزيز بعد ذلك؟ {#where-the-cicada-turned-up-next}

في 18 ديسمبر رصد موقع [1AEO](https://metrics.1aeo.com/relays.brokenbotnet.com/) الأسماء الخمسة جميعها. وهكذا باتت العقد العامة السبع عشرة نفسها تمثّل 15 اسمًا مميّزًا لمنصّات Tor، رغم أن الأسطول ظلّ يعمل على عشرة أنظمة تشغيل للمضيفات.

{{< post-figure src="images/posts/shinobi-platforms/os-polyglots-top-three-2026-12-18.png" alt="تصنيف 1AEO OS Polyglots في 18 ديسمبر 2026. تحتلّ Shinobi Relays المركز الأول بـ15 اسمًا معلنًا للمنصّات." class="post-figure--terminal" >}}
جدول *Polyglot Legend* لموقع 1AEO في 18 ديسمبر 2026. وتتضمّن [التصنيفات الكاملة]({{< relref path="posts/linux-bsd-sunos.md" lang="en" >}}#how-the-fleet-has-changed) أرقام عرض النطاق الترددي.
{{< /post-figure >}}

{{< post-figure src="images/posts/shinobi-platforms/champion-rankings-2026-12-18.png" alt="ثمانية تصنيفات من 1AEO في 18 ديسمبر 2026، منها المركز الأول في Diversity All-Rounder وOS Polyglot والثالث في Non-Linux Powerhouse." class="post-figure--terminal" >}}
ظلّت [صفحة المشغّل](https://metrics.1aeo.com/relays.brokenbotnet.com/) تعرض المركز الثاني لنا في Jurisdiction Globetrotter وFrontier Builder. وانتقل ترتيبنا في Non-Linux Powerhouse من المركز السابع في 13 ديسمبر إلى الثالث بعد خمسة أيام.
{{< /post-figure >}}
