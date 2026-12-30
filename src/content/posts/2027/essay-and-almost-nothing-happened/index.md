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

We were in the office, gathered around a big screen, and everyone was looking at the same graph. The nginx traffic went down, the Gateway API traffic went up, and in the middle they crossed and made a big X. While it happened we ran our comparisons and checked the logs and everything ... and almost nothing happened. It was fun, and pretty boring.

Like all successful migrations should be.

![Illustration of two lines crossing in a big X, nginx traffic going down and Gateway API traffic going up, with the note "almost nothing happened" where they meet.](./the-big-x.svg)

## Why change it at all?

Almost everything we run in Kubernetes at work is reached through one front door, and for years that door was ingress-nginx. In November 2025 the Kubernetes project announced that [it would be retired](https://www.kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/), and recommended moving to the Gateway API. It would keep working after March 2026, but there would be no more fixes.

Nothing was broken, and we wanted to keep it that way. So we decided to keep using nginx until the new paths had proven that they worked as expected. But how do we know that they do?

## The ladder of trust

So I built a small tool. It took the kind of requests our applications really get, sent them through both the old path and the new one, and compared the answers. It found an application that redirected to `https` through nginx but to `http` through the new gateway. Nginx had a lot of these things built in, and now we had to configure them ourselves to get the same behaviour. A few of our more advanced cases needed something more than the gateway that is built into Cilium, so we added Envoy Gateway for those.

Then we moved one application at a time, and we started with the internal paths. Everyone working at the company tested the new gateway for us, while our users stayed on the path that was already proven.

![Illustration of five steps going up: compare both paths, one application at a time, colleagues go first, keep both running, switch the users.](./steps-of-trust.svg)

That also showed us that some of our green checks couldn't be trusted. We had Argo Rollouts switch to analyze the Gateway API traffic instead of the nginx metrics. When we release a new version we run a load test against it, and automatic checks look at the metrics to decide if it's healthy. And then we saw that a version could go green even if it had no traffic at all 😱. Now that's marked as inconclusive, so we get a flag that says ... we expected a load test here, but it looks like nothing came through.

## The hidden webhook

So when we stood there in front of the big screen, the only step left was to switch the users. We had compared, tested and used the new path ourselves for a long time, and the graphs did what we hoped they would.

But we had missed one thing, a webhook from GitHub that needed to reach something inside our network. It wasn't declared in our routes like everything else, so it was hidden a bit better. For about an hour our GitHub Actions weren't triggered as fast, and the Argo CD applications weren't updated as fast. So it's not really that big of a mistake 😉.

## Did it need to take so long?

No, I don't think so. We could have finished this before summer, but we're not that many DevOps engineers and not that many developers, so when something more important comes up we switch and do that instead. March came and went and we were still running nginx. I don't think we're the only ones who have kept something a bit past its end date 😅.

The slow way gave us something too. New versions of the applications went out all the time while we were moving, and the new path kept working through all of it. I'd like to say that was the plan, but part of it was just us being busy.

In January I wrote in [another post](/posts/essay-what-do-i-need-to-learn-now/) that an agent can probably do a lot of the work in a big migration in a day or two. I still think so, the tool itself took about two days to build. But trust is more like a ladder, and I don't know how many of the steps we can skip just because the change got cheaper.

Maybe we should do it as one change next time, so we can focus on it, do the work, do the switch, and then finish it and move along. And remember the webhooks ... we'll see.

## Links

- [Ingress NGINX Retirement: What You Need to Know](https://www.kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/)
- [Gateway API](https://gateway-api.sigs.k8s.io/)
- [Envoy Gateway](https://gateway.envoyproxy.io/)
- [Cilium's Gateway API support](https://docs.cilium.io/en/stable/network/servicemesh/gateway-api/gateway-api/)
