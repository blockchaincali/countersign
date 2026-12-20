# Countersign — Codegeist 2026 demo video
**Production script for the video session**

- **Target length:** 3:00–3:10
- **Format:** 1920×1080, 30 fps, H.264 MP4
- **Narration:** voiceover by Chisom, recorded separately and laid over picture
- **Style:** a produced video, not a raw screen recording. Calm "paper, ink and seal" motion graphics bookend real footage of the app running in Jira Cloud.

---

## 1. What the video must land

1. **The problem in 5 seconds.** Agencies finish work in Jira, then chase clients over email for sign-off, and clients approve hours they can't verify.
2. **The idea in 20 seconds.** The client signs off on the *work*, line by line, with proof. Disputes go back to the team, and the pack is sealed.
3. **That it's real and built on Atlassian.** Show the real Forge app:
   - in Jira, drafting the pack;
   - in the Jira Service Management portal, where the client reviews and countersigns;
   - back in Jira: countersigned, the dispute becomes a work item, accepted lines go to the invoice.
4. **The tech (for the judges).** Forge, Jira project page, JSM portal module, Teamwork Graph, Rovo agent, MCP, Runs on Atlassian.

**One-line promise, used on the title and end cards:** *Your client signs off on the work, not the hours.*

---

## 2. Brand system for every motion graphic

| Token | Value | Use |
|---|---|---|
| Seal green | `#0F5C4A` | Primary: logo tile, stamps, highlights, progress |
| Seal green light | `#12795F` | Hover and glow accents |
| Paper | `#FBFAF7` | Background of all cards |
| Paper 2 | `#F4F2EC` | Secondary panels |
| Ink | `#17202F` | Headlines |
| Ink 2 | `#4A5568` | Body text |
| Dispute red | `#B4361D` | Only for "disputed" moments |
| Line | `#E5E2D9` | Hairlines and card borders |

**Type:**
- Headlines: elegant serif (Iowan Old Style; Newsreader or Source Serif 4 as substitutes), weight 600, tight tracking.
- UI and captions: Inter.
- Signatures: Caveat (handwritten).

**Motifs:**
- **The seal stamp:** a circular rubber stamp reading COUNTER · SIGNED with an inner dashed ring. It slams in at 2.2× scale and −30°, settles at −14° with a slight overshoot, and leaves a soft ink-bleed.
- **The signature line:** a handwritten name drawn on with a stroke reveal.
- **Fingerprint:** a SHA-256 hex string typing out in monospace.
- **Logo:** green rounded-square tile with a cream signature squiggle and underline. Take it from `site/assets/icon.svg` in the repo.

**Motion rules:**
- Ease-out cubic, 300–600 ms for UI callouts. No bouncy or cartoon easing except the stamp.
- Callouts on footage: a soft green ring (2 px `#0F5C4A`, 30% fill glow), plus a short label chip in Inter 600 (white on `#0F5C4A`, rounded 10 px).
- Zooms on footage: slow push-ins, 1.0 → 1.35× over 1.5 s, with ease-in-out, centred on the action. Never cut mid-zoom.
- Lower-third label for location, top-left, every time the setting changes: e.g. **JIRA · AGENCY VIEW** / **CLIENT PORTAL · JSM** in small caps on a paper chip.
- Speed-ups get a small "2×" chip bottom-right so it reads as intentional.

**Music:** warm, minimal, light piano or plucks, about 90 BPM. Low under the voice (−22 LUFS bed); rise slightly on the countersign stamp and on the end card.
**Sound effects** (subtle): soft paper slide on card transitions, one muted "thunk" for each stamp, a light tick per accepted line during the review sequence.

---

## 3. Source footage

| ID | File | Length | What's in it |
|---|---|---|---|
| **A** | `Countersign-compressed.mp4` | 2:14 | Agency in Jira: Countersign tab, proof on each item, Draft the pack, overview, "What the client sees", sending to TerraFirm (NCP-4) |
| **B** | `Countersign1-compressed.mp4` | 1:49 | Client: Gmail notification, sign-up (**cut**), portal request NCP-4, accept and dispute, countersign as TerraFirm, sealed card |
| **C** | `Countersign2-compressed.mp4` | 0:50 | Agency after signing: packs list "Countersigned", totals $8,055 accepted / $585 disputed, dispute note with follow-up NW-14, invoice, "11 lines marked as invoiced" |
| **D** | `countersign3.mp4` | 0:21 | Website hero (usecountersign.vercel.app) auto-playing the interactive demo |

**Hard rules for footage:**
- **Mute** all source audio.
- Never show **B 0:10–0:49**: the sign-up and password screens.
- Never show the first 2 s of **D**: it opens on an already-sealed card, then resets.
- Ignore **A 0:10–0:35**: the empty November view and a month switch.
- Ignore **A 0:50–1:05**: the pricing panel.
- The footage is 1918 px wide. Keep the Jira top bar visible wherever possible, because it proves this is real Jira. Push in for readability on detail moments.

---

## 4. Scene-by-scene

Times are the **final video timeline**. "Src" gives the source in → out and the speed.

### Scene 1 · Cold open: the problem (0:00–0:07) · motion graphic
**Visual prompt:** paper background `#FBFAF7`. Three email bubbles stack up one after another, centre-left, in Inter on white cards with hairline borders:
1. *"Hi! Could you approve November's invoice?"*
2. *"Just following up on the invoice 🙏"*
3. *"Quick nudge — any update?"*

Each lands with a soft paper slide; the stack shifts up. A small grey timestamp under each counts the days: *Day 1 · Day 9 · Day 23*. On the right, an invoice card shows **"96 hours · $8,640"**. A red question mark appears beside "96 hours", then the hours line blurs slightly to say "unverifiable".

**On-screen text** (serif, appears last, bottom): *Clients sign off on hours they can't verify.*

**VO:** "Agencies finish the work in Jira — then spend weeks chasing clients over email to approve it. And the client is approving hours they can't verify."

### Scene 2 · Title (0:07–0:12) · motion graphic
**Visual prompt:** the email stack slides out left. Centre: the Countersign logo tile scales in (0.9 → 1.0), then the wordmark **Countersign** in serif types on. Below it, the promise *"Your client signs off on **the work**, not the hours."* fades up word by word, with "the work" in seal green. A signature stroke draws under the line, ending in a small stamp tap. Tiny line beneath: *A Forge app for Jira and Jira Service Management*.

**VO:** "This is Countersign. Your client signs off on the work — not the hours."

### Scene 3 · The idea in 20 seconds (0:12–0:31) · D 0:02 → 0:21, 1×
**Visual:** full-frame website recording. Start with a subtle push-in toward the right-hand demo card (1.0 → 1.2× over the first 3 s) so the pack becomes the hero. Lower-third: **THE IDEA · INTERACTIVE DEMO**.

| Final time | On screen in D | Callout | VO |
|---|---|---|---|
| 0:12–0:16 | Fresh pack, first line accepted | Green ring on the proof chips, label "proof on every line" | "Here's the idea. Your client gets a pack of finished work — every line comes with its proof." |
| 0:16–0:20 | More lines accepted | Ring follows each ✓ Accept | "They accept what they're happy with…" |
| 0:20–0:24 | Dispute typed on the order-emails line | Red ring, label "in their own words" | "…and dispute what they're not, in their own words." |
| 0:24–0:28 | Sign panel unlocks, name typed | — | "When every line has a decision, they countersign." |
| 0:28–0:31 | Sealed card, stamp and fingerprint | Our own stamp graphic slams in over the card's stamp, plus a ring on the fingerprint | "It's sealed with a fingerprint — and the dispute goes straight back to the agency." |

### Scene 4 · Bridge (0:31–0:35) · motion graphic
**Visual prompt:** the website frame shrinks into a card and flips over. The back reads, in serif: **"Now, the real thing."** Below, three small logo-less chips in Inter: *Jira Cloud · Forge · Jira Service Management*. Paper slide sound.

**VO:** "Now — the real app, running on Atlassian."

### Scene 5 · Proof gathered automatically (0:35–0:49) · A 0:36 → 0:46 at 1×, plus a 4 s hold
**Visual:** Countersign tab in the Northwind Storefront Jira space, with the list of finished items scrolling. Lower-third: **JIRA · AGENCY VIEW**.
- Push in on the first item ("Checkout: one-page flow with saved cards"). Ring the chips in turn, 0.6 s apart, with labels:
  - "3 of 3 criteria checked" → *acceptance criteria*
  - "storefront #42" → *pull request · Teamwork Graph*
  - "Loom walkthrough" → *Loom*
- Ring the three dots on the right with the label *proof strength*.
- Freeze-frame the last 4 s with a soft vignette while the VO finishes.

**VO:** "Inside a Jira space, Countersign pulls everything finished this month and gathers its proof: acceptance criteria, pull requests and deployments from the Teamwork Graph, Loom walkthroughs, designs. Those dots score how strong each line's proof is."

### Scene 6 · Draft and preview (0:49–1:03) · A 0:45 → 0:48 at 1×, then A 1:08 → 1:22 at 1.3×
**Visual:**
- Ring and click-flash on **Draft the pack**.
- Cut to the draft overview. Push in on the stats row (Deliverables 12 · Hours 96 · Total $8,640.00) and ring the **Draft** pill with the label *private to the team*.
- Then the **What the client sees** toggle. Ring it with the label *client preview*, as the client-portal preview card appears.

**VO:** "One click drafts the pack, priced from logged hours — private to the team until it's sent. And this toggle shows exactly what the client will see."

### Scene 7 · Send (1:03–1:17) · A 1:38 → 2:02 at 2×, then A 2:02 → 2:06 at 1×
**Visual:**
- The Send to your client form fills in: portal *Northwind Client Portal*, request type, email, client name *TerraFirm*. Add a **2×** chip.
- Slow to 1× on the confirmation "Send 12 deliverables ($8,640.00) to TerraFirm? The lines lock once sent." Ring it.
- Then the toast **"Sent to terrafirmassociates@gmail.com as NCP-4"**, pushed in with the label *raised in the client's portal*.
- Lower-third: **JIRA · AGENCY VIEW**.

**VO:** "It's sent through Jira Service Management — raised in the client's portal on their behalf, so the client needs no Jira licence. Once it's sent, the lines lock."

### Scene 8 · The client is notified (1:17–1:23) · B 0:00 → 0:06 at 1×
**Visual:** the Gmail message "NCP-4 Please review and countersign: Northwind Storefront · December 2026". Blur the left Gmail sidebar and any unrelated inbox content. Push in on the subject and the **View request** link, and ring it. Lower-third: **CLIENT · EMAIL**.

**VO:** "TerraFirm, the client, gets it by email."

### Scene 9 · Arriving in the portal (1:23–1:28) · B 0:52 → 0:58 at 1.2×
**Visual:** the portal request page "Please review and countersign…" with the request details. Lower-third: **CLIENT PORTAL · JSM**. Then scroll toward **Apps → Acceptance pack**.

**VO:** "In the customer portal, the acceptance pack sits right on the request."

### Scene 10 · Review: accept, dispute, sign (1:28–2:00)
Lower-third stays: **CLIENT PORTAL · JSM**. Keep a small live counter graphic top-right that ticks *Accepted 0 → 11 · Disputed 0 → 1*, synced to the clicks.

| Final time | Src | Speed | Visual and callouts | VO |
|---|---|---|---|---|
| 1:28–1:35 | B 1:00 → 1:10 | 1.4× | The pack header with **$8,640.00** and the **0/12** ring; the first line accepted. Ring the progress ring. | "Every deliverable, with its proof. The client accepts what's done…" |
| 1:35–1:44 | B 1:13 → 1:22 | 1× | The **Dispute** typed on "Order confirmation emails in four languages": *"German emails show prices in English format (€1,234.50 instead of 1.234,50 €)"*, then **Send dispute**. Red ring, label *dispute, in the client's words*. | "…and disputes what isn't: the German emails show prices in the English format." |
| 1:44–1:48 | B 1:22 → 1:30 | 2× | The remaining lines accepted quickly, light tick sound per accept, **2×** chip. | — |
| 1:48–1:56 | B 1:30 → 1:41 | 1.4× | The COUNTERSIGN panel: "You accepted 11 deliverables ($8,055.00) and disputed 1…". Typing **TerraFirm**, the live script signature appears, the confirm box is ticked. Push in on the signature. | "With every line decided, they type their name and countersign." |
| 1:56–2:00 | B 1:41 → 1:45 | 1× | Click **Countersign** and the toast "Countersigned. A copy of the summary is on this request." | — |

### Scene 11 · Sealed (2:00–2:06) · B 1:43 → 1:49 at 1×, freeze on the last frame
**Visual:** the scroll-up reveals the **Signed acceptance** card: TerraFirm, the stamp, the fingerprint, **12/12**.
- Our motion stamp slams over the in-app stamp, with a thunk and a music lift.
- The fingerprint hex re-types in monospace, with the label *SHA-256 of exactly what the client saw*.

**VO:** "The pack is sealed with a fingerprint of exactly what they saw. Change anything, and it no longer matches."

### Scene 12 · Back at the agency (2:06–2:24) · C 0:16 → 0:36
Lower-third: **JIRA · AGENCY VIEW**.

| Final time | Src | Speed | Visual and callouts | VO |
|---|---|---|---|---|
| 2:06–2:10 | C 0:16 → 0:20 | 1× | Acceptance packs list: the row with a green **Countersigned** badge. Ring it. | "Back in Jira, the agency sees it countersigned —" |
| 2:10–2:17 | C 0:20 → 0:28 | 1.1× | Stats row: **Accepted $8,055.00** (ring green), **Disputed $585.00** (ring red), plus the signed acceptance card. | "— $8,055 accepted, $585 disputed." |
| 2:17–2:24 | C 0:30 → 0:36 | 1× | The disputed line with the client's quoted note and **follow-up NW-14**. Push in, ring "NW-14", label *dispute → new Jira work item*. | "And that dispute is already a work item for the team, in the client's own words." |

### Scene 13 · Invoice (2:24–2:34) · C 0:38 → 0:50 at 1.2×
**Visual:**
- The invoice section and the CSV preview. Ring **Export and mark invoiced**.
- Then the toast **"11 lines marked as invoiced"** and the line badges changing to "Invoiced Dec 20, 2026". Push in on one.
- Label: *only accepted work is billed*.

**VO:** "Only accepted lines go to the invoice, with links to the proof — and they're marked invoiced, so nothing is billed twice."

### Scene 14 · Under the hood (2:34–2:50) · motion graphic
**Visual prompt:** a clean architecture diagram on paper, built piece by piece (0.4 s apart), with hairline connectors drawing between nodes.
- **Centre:** the Countersign logo tile labelled *Forge app · Runs on Atlassian*.
- **Left, the agency:**
  - *Jira project page*: drafts, pack status, invoice CSV
  - *Work item panel*: the client's decision on every item
- **Right, the client:** *JSM portal module*: accept, dispute, countersign (no Jira licence)
- **Top, the proof:** *Teamwork Graph* (pull requests, deployments, repos), *Loom · Figma · Confluence links*, *acceptance criteria*
- **Bottom, AI:**
  - *Rovo agent*, with a speech bubble: "What's accepted but not invoiced?"
  - *MCP server*: five tools for Claude, Cursor and other AI clients
- **Footer badge:** *No servers · No outbound calls · Data stays in Forge storage*

**VO:** "Under the hood, it's a single Forge app with no servers of its own: a Jira project page and work-item panel for the agency, a Service Management portal module for the client, proof from the Teamwork Graph, and a Rovo agent and MCP tools, so you can ask what's accepted but not yet invoiced."

### Scene 15 · End card (2:50–3:02) · motion graphic plus a website still
**Visual prompt:**
- A still of the website hero (`usecountersign.vercel.app`) slides up into a browser card, centre-left.
- On the right, in serif: **Countersign**, then *Your client signs off on the work, not the hours.*
- Under that, three link rows in Inter, with small icons drawing in:
  - 🌐 usecountersign.vercel.app — *try the live demo*
  - ⌂ github.com/blockchaincali/countersign
  - ✦ Built for Atlassian Codegeist 2026
- Final beat: the stamp thunks onto the bottom-right corner. Hold 2 s, then fade to paper.

**VO:** "Countersign. Your client signs off on the work — not the hours. Try the live demo at usecountersign dot vercel dot app."

---

## 5. Full voiceover (for recording in one take)

Calm and confident, about 145 words a minute. Leave a short breath where a line break appears inside a scene. Total is about 410 words.

> **[S1]** Agencies finish the work in Jira — then spend weeks chasing clients over email to approve it. And the client is approving hours they can't verify.
>
> **[S2]** This is Countersign. Your client signs off on the work — not the hours.
>
> **[S3]** Here's the idea. Your client gets a pack of finished work — every line comes with its proof. They accept what they're happy with… and dispute what they're not, in their own words. When every line has a decision, they countersign. It's sealed with a fingerprint — and the dispute goes straight back to the agency.
>
> **[S4]** Now — the real app, running on Atlassian.
>
> **[S5]** Inside a Jira space, Countersign pulls everything finished this month and gathers its proof: acceptance criteria, pull requests and deployments from the Teamwork Graph, Loom walkthroughs, designs. Those dots score how strong each line's proof is.
>
> **[S6]** One click drafts the pack, priced from logged hours — private to the team until it's sent. And this toggle shows exactly what the client will see.
>
> **[S7]** It's sent through Jira Service Management — raised in the client's portal on their behalf, so the client needs no Jira licence. Once it's sent, the lines lock.
>
> **[S8]** TerraFirm, the client, gets it by email.
>
> **[S9]** In the customer portal, the acceptance pack sits right on the request.
>
> **[S10]** Every deliverable, with its proof. The client accepts what's done… and disputes what isn't: the German emails show prices in the English format.
> With every line decided, they type their name and countersign.
>
> **[S11]** The pack is sealed with a fingerprint of exactly what they saw. Change anything, and it no longer matches.
>
> **[S12]** Back in Jira, the agency sees it countersigned — $8,055 accepted, $585 disputed. And that dispute is already a work item for the team, in the client's own words.
>
> **[S13]** Only accepted lines go to the invoice, with links to the proof — and they're marked invoiced, so nothing is billed twice.
>
> **[S14]** Under the hood, it's a single Forge app with no servers of its own: a Jira project page and work-item panel for the agency, a Service Management portal module for the client, proof from the Teamwork Graph, and a Rovo agent and MCP tools, so you can ask what's accepted but not yet invoiced.
>
> **[S15]** Countersign. Your client signs off on the work — not the hours. Try the live demo at usecountersign dot vercel dot app.

---

## 6. Captions

Burn in sentence-level captions, bottom-centre, Inter 600, white on 70% ink pill. They help judges who watch muted. Also export an `.srt` from the final voiceover timing.

---

## 7. Optional pickups (about 2 minutes to record; each makes the video stronger)

1. **Dispute work item, 5 s.** In Northwind Storefront, open **NW-14**, the work item created from TerraFirm's dispute (label `countersign-dispute`). Insert it at 2:20 in Scene 12 with the label *created automatically*.
2. **Rovo, 8–10 s.** Ask Rovo: *"What's accepted but not invoiced in Northwind Storefront?"* Show the Countersign agent's answer. Insert it at the end of Scene 14, and shorten the Scene 14 diagram build by the same amount. Rovo use counts toward judging, so this pickup is the more valuable of the two.

If the Rovo pickup isn't recorded, keep Scene 14 as written. Don't claim on screen that Rovo was shown.

---

## 8. Export checklist

- [ ] 1920×1080, 30 fps, H.264, about 12–16 Mbps, AAC 48 kHz; voice around −16 LUFS integrated
- [ ] No password or sign-up screens, no unrelated inbox content, no browser-level personal tabs visible
- [ ] Every location change has its lower-third
- [ ] Captions burned in, plus an `.srt`
- [ ] Length 3:00–3:10
- [ ] Upload to YouTube (unlisted or public), titled **"Countersign — client sign-off for agencies on Jira (Codegeist 2026)"**, with the site and GitHub links in the description
