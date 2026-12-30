---
title: "Three suspensions, two reinstalls and a Tor relay that wasn't running"
seo_title: "ShinobiKuma and the TCP port 22 abuse reports"
date: 2026-12-29T23:15:00+09:00
lastmod: 2026-12-31T02:07:10+09:00
slug: "spoofed-abuse-reports"
description: "My non-exit Tor relay in Russia was reported for scanning port 22 nearly three hours after I stopped Tor. Here's what the packets and JustHost's network records showed."
summary: "I had a packet capture, a freshly reinstalled VPS and another abuse complaint. I'd stopped the capture 78 minutes too soon."
image: "images/posts/spoofed-abuse-reports/cover.jpg"
image_alt: "Snow-covered Kuma reads an abuse report beside a dark terminal as four warning-stamped envelopes cross the sky over St Petersburg."
thumbnail: "images/posts/spoofed-abuse-reports/cover.jpg"
thumbnail_fit: "cover-art"
tags: ["tor", "relay", "Shinobi", "operations"]
toc: true
draft: false
---

At 20:13 UTC on 21 December I had two firewall counters in front of me. One said 15, the other zero. Three minutes later it was 21 and zero.

The first counted what looked like replies from other people's SSH servers. The second counted outbound packets my firewall blocked on their way to port 22.

Tor was stopped. I'd just reinstalled the server.

{{< post-figure src="images/posts/spoofed-abuse-reports/cover.jpg" alt="Snow settles on Kuma as he reads an abuse report beside a silent computer. Cold coffee stains the notices at his feet. Four more envelopes cross the St Petersburg skyline." class="post-figure--wide" >}}
Kuma (熊) is Japanese for bear. I'd have quite liked to let this one hibernate over Christmas.
{{< /post-figure >}}

At [JustHost](https://justhost.ru/)'s suggestion, I started a packet capture. I sent them the file that evening and kept a copy. The last packet in it arrived at 21:23:15.

The next abuse report was for **22:41:26**. Apparently my server was scanning port 22 again.

## The complaints that kept coming back

[ShinobiKuma](https://relays.brokenbotnet.com/#576E77EE) is my non-exit Tor relay in St Petersburg, Russia. I [wrote about running it on MidnightBSD]({{< relref "posts/linux-bsd-sunos.md" >}}#midnightbsd--two-routing-tables-for-kuma) with separate routing tables for Tor and the host. The IP in the complaints was `194.87.197.42`. Kuma's [Tor fingerprint](https://metrics.torproject.org/rs.html#details/576E77EE584906041FF504592E5C51EE471707A2) is `576E 77EE 5849 0604 1FF5 0459 2E5C 51EE 4717 07A2`.

The first entry from [VXG-NET](https://www.abuseipdb.com/user/169013) was on 26 November. JustHost's records put my first reinstall on 29 November.

On 16 December the same account reported Kuma again. I saw two complaints in the panel, but support confirmed it was the same one twice. They lifted the restriction the next day without asking me to reinstall.

Three days later I was offline again. [JustHost's reply on 20 December](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/02-Provider-Correspondence/01-JustHost-Response-RU.png) explained why the dates looked so familiar. Of the three entries, only the one from the 19th was new. All three turned up again in the complaint that got me disconnected on the 22nd.

Here are the [four entries](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/06-Recurring-Abuse-Complaint/01-VXG-NET-Report-2026-12-21.webp) in chronological order. I'm using UTC throughout.

| VXG-NET report | Time (UTC) |
| --- | --- |
| 26 November 2026 | 13:49:05 |
| 16 December 2026 | 17:51:42 |
| 19 December 2026 | 22:23:53 |
| 21 December 2026 | 22:41:26 |

All four were filed under *Port Scan* and *Hacking* by reporter `169013`. The entire comment, right down to the punctuation, was the same each time.

```text
port=22, indicator_type=N/A
```

There's a small trap here if you're looking at the screenshots. At [20:44 on the 21st](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/06-Packet-Capture-and-AbuseIPDB.webp) the API already said **four reports** from two reporters, with an abuse confidence score of 13%. Only three of those were from VXG-NET. The other was an *Exploited Host* report from ICS Labs at 12:07:16 on 26 November. I don't know whether it was related. The [older export](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/03-AbuseIPDB/01-Original-Report-Export.csv) also includes entries from July 2026 and March 2023, outside that API snapshot. [Spamhaus](https://check.spamhaus.org/results?query=194.87.197.42) showed no issues when I checked.

## What was Kuma doing on port 22?

My own SSH server listened on a different port. That told me precisely nothing about where the VPS could connect **out**.

Kuma's [exit policy](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/01-Technical-Evidence/05-Tor-Identity-and-Configuration.txt) was `reject *:*`. Nobody could use it as the last hop out of Tor to SSH into somebody else's machine. That still left every process on the VPS, including Tor itself, to account for.

On MidnightBSD 4.0.10, IPFW rule `1202` had [blocked 44 packets](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/01-Technical-Evidence/07-IPFW-Accounting.txt), 2,640 bytes in total. I'd limited the rule to 20 log entries. Of the [20 I could look up individually](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/01-Technical-Evidence/04-IPFW-Historical-Denials.txt), 18 went to NTH302R1 and two to NTH303R1.

[Both were Tor relays](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/04-Public-Verification/01-Relay-References.txt). They'd both picked port 22 for their ORPort, the port where they accepted connections from other Tor relays.

That gave me a perfectly ordinary reason for Kuma to try those two addresses. The log didn't tell me which process sent each packet, or where the other 24 were going. The earliest denial I had was from 1 December. I couldn't use it to say what happened in November.

I wanted to compare those addresses with the ones in the complaint. It didn't list a single destination.

## A fresh install, the same IP

JustHost gave me 24 hours of network access to recover my data. I was to leave Tor stopped and prevent outbound connections to TCP port 22. Another complaint could get the server disconnected again.

I could get in over SSH, but the noVNC console was down for maintenance. JustHost handled the reinstall for me on 21 December. Debian 13 wasn't available as a template, so we used Debian 12 and I upgraded it to 13. Both IP addresses stayed the same.

I use [two jump hosts](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/SX6IGB2BTOEJIPUOULPNA4SH4C4O2OQZ/) to get to Kuma over SSH as an extra precaution. After the reinstall I set up key-only SSH, Fail2Ban and persistent logging again, with the firewall denying incoming traffic by default.

This time I wanted a count even if the logs filled up. I set nftables to block and count every outbound packet headed for TCP port 22 over IPv4 or IPv6. Only the logging was rate-limited.

Once the block was in place I briefly ran Tor with [descriptor publication disabled](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/04-Outbound-TCP22-Blocked.webp), then stopped it and disabled automatic startup. [The shutdown log](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/02-Tor-Shutdown-Evidence.txt) puts that at **19:59:27**. That's how I ended up watching [those two counters](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/05-Firewall-Counters.webp) a few days before Christmas.

The 22:41 report came nearly three hours after I stopped Tor. JustHost received the complaint at 05:42 the next morning, 22 December. [Kuma was disconnected again](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/06-Recurring-Abuse-Complaint/03-JustHost-Investigation-Response.txt).

Two reinstalls and three suspensions. I was getting quite good at reinstalling Kuma. I'd much rather have been running it.

## Replies to a question I hadn't asked

When I SSH into a machine, my end normally sends a TCP packet called a SYN. If the other end is listening, it sends a SYN-ACK back. My end acknowledges that with an ACK. That's the [three-way handshake](https://www.rfc-editor.org/rfc/rfc9293.html#section-3.5), before I even get as far as authenticating with SSH. A closed port can answer the SYN with a reset instead.

Here's what two of the packets looked like, with the remote addresses left out. Both arrived from port 22 on 21 December. I've shortened the times to whole seconds.

| UTC | Kuma port | Flags |
| --- | --- | --- |
| 20:44:24 | 53475 | RST-ACK |
| 20:46:34 | 47635 | SYN-ACK |

I couldn't find the outgoing half of either conversation.

Suppose a packet arrives at someone else's machine with my IP address in the source field. Where does the reply go? To me. If somebody forged that source address, that's IP spoofing. The replies that come back to me are called backscatter.

<figure class="post-figure">
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 450 268" width="100%" role="img" aria-labelledby="kuma-flow-title kuma-flow-desc">
  <title id="kuma-flow-title">How an unsolicited reply could reach Kuma</title>
  <desc id="kuma-flow-desc">A dashed arrow represents a hypothetical SYN carrying Kuma’s address from an unknown sender to a remote port 22. A solid arrow represents the direction seen at Kuma, an incoming SYN-ACK or RST-ACK from port 22. The first packet was not observed.</desc>
  <rect width="450" height="268" rx="12" fill="#111e30"/>
  <g font-family="sans-serif" font-size="19" font-weight="bold" text-anchor="middle">
    <rect x="16" y="16" width="418" height="46" rx="8" fill="#302b31" stroke="#efb775"/>
    <text x="225" y="46" fill="#ffd191">Unknown sender</text>
    <path d="M42 63v37" stroke="#efb775" stroke-width="3" stroke-dasharray="6 5"/>
    <path d="m34 97 8 11 8-11" fill="#efb775"/>
    <text x="62" y="91" text-anchor="start" fill="#ffd191" font-weight="normal">Possible SYN with Kuma’s address</text>
    <rect x="16" y="110" width="418" height="46" rx="8" fill="#223653" stroke="#91b3eb"/>
    <text x="225" y="140" fill="#d9e6ff">Remote TCP port 22</text>
    <path d="M42 157v37" stroke="#6be4cd" stroke-width="3"/>
    <path d="m34 191 8 11 8-11" fill="#6be4cd"/>
    <text x="62" y="185" text-anchor="start" fill="#88efdc" font-weight="normal">Observed SYN-ACK or RST-ACK</text>
    <rect x="16" y="204" width="418" height="46" rx="8" fill="#163739" stroke="#6be4cd"/>
    <text x="225" y="234" fill="#c4fff3">ShinobiKuma</text>
  </g>
</svg>
<figcaption>One possible explanation for the backscatter. I saw packets arriving at Kuma in the direction of the solid arrow. The dashed part is my hypothesis.</figcaption>
</figure>

The [redacted packet capture (PCAP)](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/07-TCP22-Packet-Capture-Redacted-IPv4.pcap) has 109 IPv4 packets. I counted 52 SYN-ACKs and 50 RST-ACKs **from** port 22. The remaining seven were SYNs coming **to** port 22 on Kuma. Those seven are easy to mix in if you just count everything with a 22 in it.

I captured no outgoing IPv4 packets involving TCP/22 in that window. I left out 24 unrelated IPv6 records and cleared the link-layer addresses in the public copy. The [capture notes](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/05-Post-Reinstallation-Evidence/08-Packet-Capture-Summary.txt) give the exact times and both file hashes.

I'd have loved to send JustHost a capture covering 22:41. Mine stopped 78 minutes too early. And a zero on an nftables rule only tells me what went through that rule. It can't rule out every way of sending raw packets from a machine.

So I kept asking JustHost what **they** could see leaving my VPS.

## Who else was getting these reports?

Reading [Pierre Bourdon's post from October 2024](https://delroth.net/posts/spoofed-mass-scan-abuse/), I recognised the bit where delroth went looking for outgoing scans and found resets coming the other way. He'd also gone through the perfectly reasonable exercise of checking which Tor relays used port 22.

The following month, [gus wrote up the Tor Project's investigation](https://blog.torproject.org/defending-tor-mitigating-IP-spoofing/). A coordinated spoofing attack had triggered complaints against Tor infrastructure, including non-exit relays. With help from the community, InterSecLab and GreyNoise, they traced the source and got it shut down on 7 November 2024. I sent that post to JustHost. I had no evidence connecting whoever did that to Kuma two years later.

On 22 December I [asked tor-relays](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/thread/CZHZFJYWUTOUVYNTNRIQSZ6OJUZQJRNT/) whether anyone else was hearing from the same reporter.

[Marco Moock](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/XOS2B75WIY3SS7C7L6TBVFZJC2EESWHM/) suggested checking open sockets and the firewall's connection tracking table. I'd have liked to do that straight away. SSH was unreachable and the console was still down. There's a slight inconvenience to disconnecting a server and then trying to investigate what's happening on it.

[Ali from ClaireNET](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/Z75INPFZJFF3XK7LZDU74VQS34LXTVFQ/) had dealt with complaints from several places. What helped in Ali's case was getting the provider to block outgoing port 22 themselves and leave a note explaining the backscatter. I asked for a provider-side block too.

Another operator, forest, pointed me to [a discussion on LowEndTalk](https://lowendtalk.com/discussion/comment/5029074/#Comment_5029074). In [forest's account on the list](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/XQSK47XSTDS3HNMZN5L3ET7RKIPAMW4V/), JustHost had found no outgoing port 22 packets during the period under dispute. Those servers silently dropped invalid packets and the complaints kept coming. One possibility forest raised was that somebody was sending forged traffic to both sides independently. I couldn't tell from my end whether the hosts in my capture had anything to do with the complaints.

We did find the name VXG-NET on [ENTERNET's IX member list](https://www.enternet.jp/services/ix/members/). [forest had already written](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/D43Y6XA5W2BMJFYJNWO4EEBZFHALNOSB/) to ENTERNET, a Japanese university's network operations centre and another relay operator, so I held off sending another round of emails. I still don't know whether the IX member and the AbuseIPDB account have anything in common beyond the name.

[George](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/YDIPATZ2ZSM5ZOPBWDK4JOLZA3O72A63/) suggested getting the explanation in front of the people receiving the alleged scans too. It helped to think about what their logs would look like. They could faithfully record my IP on an incoming SYN and I'd still have no record of sending it.

I could spend Christmas rewriting Kuma's firewall rules and somebody on another network could still put my IP address on a SYN. The first packet my firewall might see would be the reply.

That's where [BCP 38](https://www.rfc-editor.org/rfc/rfc2827) comes in. The provider carrying that SYN can check the source address against the ranges assigned to the customer who sent it. If it falls outside those ranges, the provider can drop the packet before it reaches the Internet. What I could do as a customer was ask JustHost to check what actually left Kuma at 22:41.

### Should I just leave port 22 blocked?

[Roger Dingledine](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/7N3J4WOLAHBXTI7KM7NSOH7Q765RYOE6/) pointed out what I'd already managed to demonstrate with my own IPFW logs. A relay can use port 22 for its ORPort. So can a bridge. A permanent block can prevent a legitimate relay connection or delay a bridge reachability test.

A temporary block can help settle a dispute, especially if the provider can verify it independently. For normal operation I'd follow [Tor's guidance on outgoing filters](https://support.torproject.org/relays/running/configure-outgoing-filters/). Please don't copy my troubleshooting rule into your relay setup.

## What JustHost saw at 22:41

On Christmas Day I finally got a look at the fifteen minutes my own capture had missed. JustHost's engineers had checked **22:35 to 22:50 UTC on 21 December**. If you're reading the Russian reply below, that's 01:35 to 01:50 Moscow time on the 22nd.

{{< post-figure src="images/posts/spoofed-abuse-reports/network-findings-2026-12-25.png" alt="JustHost’s redacted Russian reply says there was almost no outbound traffic and no port 22 scanning in the interval they checked. They lacked per-port data for the three earlier dates." class="post-figure--terminal" >}}
JustHost, 25 December. [My English translation](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/07-Independent-Network-Investigation/02-JustHost-Network-Findings-EN.txt). The times in the body of their reply are Moscow time.
{{< /post-figure >}}

Their engineers found **no outbound port 22 scanning** from my VPS and almost no outbound traffic at all. They described unsolicited SYN-ACKs and RST-ACKs without outgoing connections as characteristic of a third party spoofing my IP.

That was the first answer I had from outside my own machine for the time that mattered. They also told me exactly where their records ran out. They didn't have equivalent per-port data for 26 November, 16 December or 19 December.

The VPS was still disconnected. My renewal was due the next day.

## Who gets the abuse mail?

[JustHost asked me to write to InterLIR](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/07-Independent-Network-Investigation/04-InterLIR-Referral-EN.txt). I pay JustHost for the VPS. Where did InterLIR come into it?

I looked up `194.87.197.42` in the RIPE database. Following the links out of that one record takes you to quite a few different organisations.

* The parent [194.87.0.0/16 allocation](https://rest.db.ripe.net/ripe/inetnum/194.87.0.0%20-%20194.87.255.255.json) is registered to [Reliable Communications s.r.o.](https://rest.db.ripe.net/ripe/organisation/ORG-RCS23-RIPE.json). The country field there says CZ. My VPS was in Russia.
* The more specific [194.87.196.0/23 assignment](https://rest.db.ripe.net/ripe/inetnum/194.87.196.0%20-%20194.87.197.255.json) lists [Baxet Group Inc.](https://rest.db.ripe.net/ripe/organisation/ORG-BGI3-RIPE.json) and the maintainer `interlir-mnt`. Follow the [abuse contact](https://rest.db.ripe.net/ripe/role/ACRO45564-RIPE.json) and you get `ripe@interlir.com`.
* [RIPEstat](https://stat.ripe.net/data/network-info/data.json?resource=194.87.197.42) showed the /23 announced by [AS51659](https://rest.db.ripe.net/ripe/aut-num/AS51659.json), [LLC Baxet](https://rest.db.ripe.net/ripe/organisation/ORG-LB12-RIPE.json). The [RPKI check](https://stat.ripe.net/data/rpki-validation/data.json?resource=AS51659&prefix=194.87.196.0/23) was valid when I looked. That tells me the AS was authorised to originate the route. It says nothing about who sent a particular TCP packet.

That explained the email address. Whatever commercial arrangements exist between them are beyond what I can tell from a registry lookup.

On 25 December I sent a signed email from my abuse address with the IP, the time of the latest report, JustHost's findings and my capture. I asked for the destination IPs and ports, exact timestamps with time zones, the original detection records and how they'd identified my server as the source.

JustHost had asked me to forward the reply to them. InterLIR saved me a step and forwarded my own email straight back to JustHost.

There were no answers attached. Support confirmed that InterLIR's complaint of 22 December listed the same four times to the minute, *Port Scan*, *Hacking* and port 22. No destinations, no time zone, no network logs. We could line those entries up with the AbuseIPDB reports. I still don't know how InterLIR obtained them.

JustHost also asked InterLIR directly for the destination addresses, ports, times, logs and the basis for identifying my IP. They requested that the complaint be withdrawn. They agreed they could decide my appeal using their own network data even if InterLIR never replied.

### Was it just my address?

I wanted to know how often the same account reported other addresses on the same network. So that was my Christmas Day reading sorted.

I queried AbuseIPDB with a 365-day window for every address in `194.87.197.0/24`, seven addresses for JustHost websites and one additional Baxet address. My saved results contained **838 reports across 264 addresses**. Only Kuma's address had reports from VXG-NET.

I picked that /24 because I was in it. That leaves an awful lot of JustHost unexamined. It also tells me very little about whether anyone singled Kuma out.

Outside that sample I'd already [mentioned on tor-relays](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/FXMKS7KSQGW7LFEBIQFHTRUOHWHAZ6WK/) that 1AEO's non-exit relay [token](https://metrics.1aeo.com/relay/6AF0FA4268DA70A58D5C97247D9E9377DDDBA0A3/) had similar [reports against 64.65.62.41](https://www.abuseipdb.com/check/64.65.62.41). The latest I saw there was at 18:26:50 on 21 December.

I asked whether I could move Kuma to an address from a different range, preferably one allocated directly to the host. JustHost assigns addresses automatically from the pool at that location. They couldn't promise a particular range or owner. And if the problem followed the public address of a relay, how long would a new one help?

## No third reinstall

I'd been a JustHost customer since December 2025. I'd already put enough money on the account for the next few months and I was about to pay for another month on a VPS I couldn't reach. To their credit, JustHost moved my renewal from 26 December to 1 January. That gave me six extra days.

By 27 December they'd [withdrawn the complaint and restored network access](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/07-Independent-Network-Investigation/07-JustHost-Final-Decision-EN.txt). Their engineers' findings were enough. I could keep the installation and they no longer needed a reply from InterLIR. They said the violation flag would clear automatically and I'd be able to change the IP or location again. I haven't independently confirmed that part.

I followed up with InterLIR by live chat on the 27th. I got an automated acknowledgement. I also tried their ticket portal, which required a completed profile. I didn't submit a ticket there. By the time JustHost closed the complaint, neither of us had the destination addresses or the logs I'd asked for. I have no confirmation that InterLIR cleared anything on their end.

I'd also submitted a takedown request through my AbuseIPDB account. I shared the firewall records and kept adding evidence to the folder I'd sent them as new reports and replies came in. Two lines in their [reporting policy](https://www.abuseipdb.com/reporting-policy) were particularly relevant. They rule out reports where the source is likely spoofed, and require the three-way handshake to complete for a TCP connection to be reportable.

That's why I wanted to see what came back **after** the SYN-ACK. Did the machine on the other end ever see the final ACK?

{{< post-figure src="images/posts/spoofed-abuse-reports/takedown-2026-12-29.png" alt="AbuseIPDB lists the takedown request for 194.87.197.42 as Approved on 29 December 2026." class="post-figure--terminal" >}}
29 December. [The approval email](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/08-AbuseIPDB-Resolution/01-Takedown-Approval-Email-Redacted.png) confirmed removal. [The public lookup that day](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/08-AbuseIPDB-Resolution/03-Clean-IP-Status.png) showed 0% abuse confidence and no reports.
{{< /post-figure >}}

I don't think I've ever been so pleased to open [Kuma's IP page](https://www.abuseipdb.com/check/194.87.197.42) and find absolutely nothing to read. I still don't know where the suspected spoofed packets originated, who sent them or why. The approval doesn't tell me what VXG-NET saw or establish that anyone filed a bad report knowingly.

## Keeping the evidence somewhere I could reach it

I started out sending logs and screenshots privately. Each time a new complaint came in, I had to explain which dates we'd been through already, which system I'd been running and which bit of evidence covered which hour. Even my first README had gone out of date by the end of the day I wrote it.

I've kept that [first README](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/01-Technical-Evidence/00-Original-README-2026-12-21.txt) in the [Shinobi Public Archive](https://archive.brokenbot.net/) alongside the original report export, firewall excerpts, redacted IPv4 capture, support replies in Russian with English translations and the takedown decision. Start with the [timeline](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/07-Independent-Network-Investigation/05-Investigation-Timeline-UTC.txt) if you're trying to match the times up. You can also [download the whole folder as a ZIP](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence-2026-12-29.zip).

I signed the [SHA-256 manifest](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/SHA256SUMS.txt) with [my OpenPGP key](/0xB3BD6196E1CFBFB4.asc). The [detached signature](https://archive.brokenbot.net/ShinobiKuma-AbuseIPDB-Evidence/SHA256SUMS.txt.asc) lets you check that you've got the files I shared. I've kept the unredacted originals private.

## Why I still want a relay in Russia

When I [wrote back to the list on 29 December](https://lists.torproject.org/mailman3/hyperkitty/list/tor-relays@lists.torproject.org/message/WHEZ6BEWHR5TFC3EIKZ65I7YAKMIY73L/), Tor was stopped and the VPS was powered off. This time I'd done it myself.

JustHost confirmed that I could run a non-exit relay. I asked what would happen if I switched it back on and another complaint arrived tomorrow with the same one-line comment.

They couldn't promise I'd stay connected. They also wanted the outbound port 22 block in place before I started Tor again. The network restriction is automatic. Their usual procedure for a port-scanning complaint calls for a reinstall, with each case reviewed individually. They did say they'd include their investigation and my logs in future reviews. They also suggested keeping a copy of Tor's configuration and identity keys off the server.

That's good advice. Keep those backups encrypted and make sure you can restore them. I'd add one thing after this week. Save the evidence off the server too. The moment you need a log most might be the moment you lose SSH.

If you're on the hosting side, the most useful thing JustHost did for me was check fifteen minutes of traffic **outside** my VPS. Please keep that data long enough to review an appeal, and check which entries you've already resolved before suspending a customer again. If you're sending the report, include the destination, the time zone and what you saw of the handshake. I'd have happily spent Christmas comparing two sets of timestamps if I'd had both sets.

Cancelling the VPS would be a perfectly reasonable decision. I can budget for another month of hosting. It's a lot harder to plan for another evening rebuilding a machine every time somebody sees its address in a log.

I wrote in [Returning the Favor]({{< relref "posts/tor-relays-project.md" >}}) about having to ask for bridges when I couldn't reach Tor directly. A [bridge](https://bridges.torproject.org/) gives someone another way in when public relay addresses are blocked. Kuma's address is right there in the public list. Putting it in St Petersburg doesn't get someone in Russia past that block. As a middle relay it carries traffic between other relays once somebody has a way in.

I run both kinds. I remember needing the first and taking the rest of the circuit for granted.

When I look for a home for [another relay]({{< relref "posts/diversity-first.md" >}}), I check the country, which autonomous system announces the address and which operating systems I can maintain there. It would be easy to put the next few on networks where I already know the support team and have a working install down to a few minutes. Then one provider's decision could take several of them out together.

If I rule out a country every time running a relay there gets difficult, I'll end up with a very short list of places I'd be happy to host in. I don't want the first places I cross off to be the ones where people already have trouble reaching Tor.

Thanks to everyone on tor-relays who spent a bit of their Christmas looking at port 22 with me. <3

I still want to run Kuma in Russia. Before I switch it back on, I need to sort out two things with a host. Can Kuma reach the other relays, including the ones on port 22? And if the same four dates come back with a fifth one underneath, can we check that fifth one before I wipe the disk?
