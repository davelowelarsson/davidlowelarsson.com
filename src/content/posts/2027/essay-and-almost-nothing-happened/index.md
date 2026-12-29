---
title: "And almost nothing happened"
description: "How we moved our Kubernetes traffic from nginx to the Gateway API, one step at a time, until the big switchover was wonderfully boring."
pubDate: 2027-02-04
liveFrom: 2027-02-04
category: essay
draft: false
tags: ["kubernetes", "gateway-api", "nginx", "devops", "testing"]
cover: ./the-big-x.png
coverAlt: Illustration of two lines crossing in a big X, nginx traffic going down and Gateway API traffic going up.
---

We were watching two graphs on a dashboard. The nginx traffic went down, the Gateway API traffic went up, and in the middle they crossed and made a big X. We had tested it so much that there wasn't much left to be nervous about. It was wonderful, and pretty boring 😁.

![Illustration of two lines crossing in a big X, nginx traffic going down and Gateway API traffic going up, with the note "almost nothing happened" where they meet.](./the-big-x.svg)

Well, almost. We had forgotten a webhook from GitHub that needed to reach something inside our network. So we switched back ... and then got a bit stuck, because DNS had already picked up the new addresses and didn't want to switch back (I think). It wasn't really an outage or a big issue, but we did have to fix the webhooks afterwards.

## Why change it at all?

Almost everything we run in Kubernetes at work is reached through one front door, and for years that door was ingress-nginx. In November 2025 the Kubernetes project announced that [it would be retired](https://www.kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/), and recommended moving to the Gateway API. It would keep working after March 2026, but there would be no more fixes.

Nothing was broken, and we wanted to keep it that way. So we decided to keep using nginx until the new paths had proven that they worked as expected. But how do we know that they do?

## The ladder of trust

I built a small tool that took the kind of requests our applications really get, sent them through both the old path and the new one, and compared the answers. It found an application that redirected to `https` through nginx but to `http` through the new gateway. Nginx had a lot of these things built in, but with the Gateway API we had to configure them ourselves to get the same behaviour.

It also turned out that a few of our more advanced cases needed something more than the gateway we started with. That one is built into Cilium, and we didn't want to rush a Cilium upgrade just for this, so we added Envoy Gateway for those.

Then we moved one application at a time. We have internal paths and external paths, so we could switch the internal ones first. Everyone working at the company tested the new gateway for us, while our users stayed on the path that was already proven.

![Illustration of five steps going up: compare both paths, one application at a time, colleagues go first, keep both running, switch the users.](./steps-of-trust.svg)

We also learned to be suspicious of green checks. When we release a new version we run a load test against it, and automatic checks look at the metrics to decide if it's healthy. Because the internal paths had moved we could point those checks at the new gateway early, and then we saw that they were way too accepting. A version could go green even if it had no traffic at all 😱. Now that's marked as inconclusive, so we get a flag that says ... we expected a load test here, but it looks like nothing came through.

## Were we too careful?

Probably. We could have finished this before summer if we had just pushed through and not been distracted by other things. But we're not that many DevOps engineers and not that many developers, so when something more important comes up we switch and do that instead. March came and went and we were still running nginx. I don't think we're the only ones who have kept something a bit past its end date 😅.

But the slow way gave us something too. While we were moving, everything else was changing around it, with new versions of the applications going out all the time. So the new path didn't just work on the day we tested it, it kept working in the long haul. I'd like to say that was the plan, but part of it was just us being busy.

In January I wrote in [another post](/posts/essay-what-do-i-need-to-learn-now/) that an agent can probably do a lot of the work in a big migration in a day or two. I still think so, the tool itself took about two days to build. But trust is more like a ladder, it takes time, and I don't know how many of the steps we can skip just because the change got cheaper.

Next time I'd like to climb a bit faster, and remember the webhooks ... we'll see.

## Links

- [Ingress NGINX Retirement: What You Need to Know](https://www.kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/)
- [Gateway API](https://gateway-api.sigs.k8s.io/)
- [Envoy Gateway](https://gateway.envoyproxy.io/)
- [Cilium's Gateway API support](https://docs.cilium.io/en/stable/network/servicemesh/gateway-api/gateway-api/)
