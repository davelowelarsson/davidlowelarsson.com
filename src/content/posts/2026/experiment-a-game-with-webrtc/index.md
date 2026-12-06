---
title: "One more game, and a little WebRTC"
description: "A small game for the TV and our phones became an experiment in WebRTC, old browsers and what might be useful in a classroom."
pubDate: 2026-12-15
liveFrom: 2026-12-15
category: experiment
draft: false
tags: ["webrtc", "experiments", "learning", "web"]
cover: ./cover.png
coverAlt: "QR P2P game logo with coloured squares and the words Scan, Tap, Win"
---

One evening I built [qr-p2p](https://p2p.saltast.com) to try out WebRTC. The idea was simple: open a room on a big screen, scan a QR code with a phone, and play together. The TV shows the game and keeps the score, while the phones are the controllers. We move our dots towards targets and lift a finger to claim them, and the first player to ten points wins (or just "click" as fast as you can 😉).

![QR P2P game logo with coloured squares and the words Scan, Tap, Win](./cover.png)

<!-- Image idea: the game on the TV with phones joining. Alt: "The game on a TV with players using phones as controllers." Use example room codes and avoid personal details. -->

I wanted to understand how devices could talk to each other in a browser, and building a game gave me something I could actually test. My youngest daughter and I tried it a couple of times (she wanted to play a lot .. so it seems like this happens to be rather fun as well), and I still have a lot to learn about WebRTC ... but now I have something I can pull apart and experiment with.

## The introduction

The phones need to find the TV before they can talk to it. A small WebSocket server helps with that introduction: the TV sends an offer, the phone answers, and they exchange possible network paths through the server. Once connected, the game messages travel over WebRTC data channels between the phones and the TV.

![Diagram of a TV and phones exchanging game messages directly after a signaling server introduces them](./system-diagram.svg)

*The dashed lines are for signaling, and the yellow lines carry the game messages. The room code and QR are examples.*

Each phone connects to the TV, not to the other phones. The TV forwards the players' moves, runs the game and keeps the score.

I've only configured STUN, and no TURN server. As I understand it, STUN helps a device discover the address and port it appears to have from outside its network. WebRTC's ICE process tries possible paths between devices, including that address. STUN doesn't carry the game messages ... it helps the devices find a path. There's more in [MDN's introduction to the protocols](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Protocols).

I also tried connecting a phone using mobile data instead of Wi-Fi. I had thought it would only work on the same network, but it worked! I didn't check which path the connection actually chose, so I can't say exactly how it got through. Next time I want to look at the selected connection in `chrome://webrtc-internals` on a laptop host and compare Wi-Fi with mobile data.

## The old TV

The part that surprised me was that it worked on our 2019 smart TV with its old browser ... after a bit of work (it definitely didn't work on the first try 😅). At first the TV tried to answer a connection when it should have offered one, because the browser returned an empty remote description where I had expected `null`. Keeping track of whether a remote description had actually arrived fixed that.

There were other things to account for too, like an older WebRTC constructor and making sure the JavaScript could run in the TV's browser. I also needed errors to show up on the screen, since I couldn't just open the developer tools on the TV and see what had happened.

This is what happens as each phone joins. The server is still useful for reconnecting, but it doesn't have to carry every move.

```mermaid
sequenceDiagram
  participant TV as TV / host
  participant Server as Signaling server
  participant Phone as Phone
  TV->>Server: Create room
  Server-->>TV: Room ready
  loop For each phone
    Note over TV,Phone: Phone scans the QR on the TV
    Phone->>Server: Join room
    Server-->>Phone: Joined
    Server-->>TV: Player joining
    par Offer and answer
      TV->>Server: Offer
      Server->>Phone: Offer
      Phone->>Server: Answer
      Server->>TV: Answer
    and Possible network paths
      TV->>Server: ICE candidates
      Server->>Phone: ICE candidates
      Phone->>Server: ICE candidates
      Server->>TV: ICE candidates
    end
    Note over TV,Phone: Check paths and open a data channel
    Phone->>TV: Game messages
    TV->>Phone: Game updates
  end
```

## More players, more messages

The game currently has a limit of eight players because I gave it eight distinct colours, not because WebRTC stops there. Each phone calculates its own pointer coordinates and sends them to the TV, which passes them on so everyone can see the dots. The TV checks the coordinates and acts as the referee when a player claims a target: it decides whether the claim hit and awards points.

WebRTC doesn't require me to put the TV in the middle like this. The phones could connect directly to each other instead, but they would still need a way to agree on the score and who was first. In this game the TV makes those decisions. Add more players and there are more movements for it to receive and more phones to send each movement to ... and that could get expensive on older, slower hardware.

Something like a quiz, where a phone sends an answer occasionally instead of constantly sharing a pointer, could be much less demanding. I haven't measured how many players either approach could support, though, and I wouldn't assume a classroom full of devices would work just because a family game did.

The network matters too. A school or corporate network might prevent devices from connecting directly, and I haven't tested this game on one. TURN can relay traffic through a server when a direct connection isn't possible, but then that server needs to carry the traffic and there is a cost to that. It isn't a guarantee that every network will allow a connection either.

I keep thinking about small applications for learning ... maybe a shared quiz, or another way for students to participate from their own devices while a teacher uses a common screen. It could also be interesting to enrich an existing service with a small interaction like this, without having every movement go through the application server.

I don't know yet which of those ideas would actually help a teacher in their workday, or how the game/quiz/learning experience would behave on a real classroom network. I would like to try a less connection-intensive activity and test a TURN server too. Maybe I could add some debugging and quality-of-service measurements, like connection failures and delays, to learn where it struggles. But then I also need concent and ask if they want to share a small amount of technical information to help improve the service 🤔 I'd need to work out what to collect and how to explain it first.

After those first tests with my youngest daughter, we sat down with the whole family and my mother-in-law to play together. Even my mother-in-law said "just one more time" 😄 ... so I think the game was fun!

## Links

- [The game](https://p2p.saltast.com)
- [Introduction to WebRTC protocols](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API/Protocols), MDN
- [Interactive Connectivity Establishment (ICE)](https://www.rfc-editor.org/rfc/rfc8445), RFC 8445
- [Session Traversal Utilities for NAT (STUN)](https://www.rfc-editor.org/rfc/rfc8489), RFC 8489
- [Traversal Using Relays around NAT (TURN)](https://www.rfc-editor.org/rfc/rfc8656), RFC 8656
