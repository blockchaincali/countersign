# Countersign video: add the MCP segment (Scene 14b)
**Edit brief for the video session**

**Base video:** `Countersign_Demo_1080p.mp4`
- 3:01.6, 1920×1080, 30 fps.
- Keep everything as it is, except for the one insert below.

**New footage:** `20261220-1819-09_4105940.mp4`
- 1:22, 1918×824.
- A screen recording of Claude calling Countersign's tools through the Atlassian MCP server.
- Mute its audio, if it has any.

**Goal:** the Devpost rules ask the video to show "any relevant bonus prize specifics". We're entering **Best app with Atlassian MCP**, so the video must show an outside AI client actually using Countersign's MCP tools. Right now MCP appears only as a label in the "Under the hood" diagram.

**New length:** about 3:28. That's well under the 5-minute limit.

---

## 1. Where it goes

| Base video time | What's there now |
|---|---|
| 2:30.0–2:47.3 | **Under the hood** diagram. It finishes on the full diagram with the green footer "No servers · No outbound calls · Data stays in Forge storage". |
| 2:47.3 → | Transition into the **end card**: website still, Countersign wordmark, links, stamp. |

**Insert Scene 14b between the diagram and the end card.** Cut at the last frame where the full diagram is on screen, just before the end-card transition starts (about 2:47.3; find the exact frame). Everything from the end card onward shifts later by the length of the insert.

Keep the music bed running under the insert, ducked under the voice as elsewhere. Extend it rather than cutting it.

---

## 2. Scene 14b: "Ask your own AI" (about 26 s)

### 14b-1 · Bridge from the diagram (0:00–0:03 of the insert) · motion graphic
**Visual prompt:**
- On the existing diagram, the bottom-right node (the MCP server, "Five tools for Claude, Cursor and other AI clients") gets a 2 px seal-green ring and a soft glow. All other nodes dim to 40%.
- The camera pushes into that node, 1.0 → 1.6× over 1.2 s, ease-in-out.
- The node then expands into a paper browser card (white, 1 px `#E5E2D9` border, 18 px radius, soft shadow) that fills about 88% of the frame. Use the same card style as the rest of the video.
- A small chip appears above the card, top-left: **`mcp.atlassian.com/forge/73f9c625…`**, in monospace, white on `#0F5C4A`, 10 px radius.

**Lower-third** (same style as the others): **CLAUDE · VIA ATLASSIAN MCP**

### 14b-2 · The question and the tool calls (0:03–0:12) · source 0:03 → 0:31 at **3×**
- The recording sits **inside the browser card** on the paper background. Scale it to the card width, about 1700 px wide.
- On screen: the question *"Using Countersign, list what we delivered in the Northwind Storefront project this month, with proof."* appears, then Claude's tool-call rows run ("Using Countersign: list deliverables with proof", etc.).
- Add a **3×** chip, bottom-right, as on other sped-up shots.
- Callouts:
  - About 0:04: a green ring on the user's question bubble, with the label **"plain-English question"**.
  - About 0:07: a green ring on the first **"Used Countersign"** / tool-call row, with the label **"Countersign tool · rovo:mcp"**.
- **If any frame shows status text that mentions "duplicate"**, blur it or cover it with the tool-call callout, or trim those frames. That text refers to leftover test data, not a product feature.

### 14b-3 · The answer: deliverables with proof (0:12–0:23) · single frame at source **0:40.5**, held
- **Do not show source 0:33–0:39.** The answer's opening paragraph (about NW-8 to NW-13 being duplicates) is visible there. It's about leftover test data and must not appear.
- Instead, take one frame at **0:40.5**. There the deliverables table is fully visible: NW-1 to NW-6 with Hours, Proof links and criteria, and "All six are marked done on 20 December and delivered by you." below it.
- **Crop to the table only.** Start below the line that reads "to." at the top, and end just under "All six are marked done… delivered by you." The crop must not include the "Before this goes to the client" bullets.
- Present the crop in the same browser card, with a slow push-in (1.0 → 1.15× over the hold) and a subtle shimmer reveal down the rows (0.15 s per row).
- Callouts, staggered 0.8 s apart:
  - A ring on the **Proof** column, label **"the proof behind every line"**.
  - A ring on the **criteria** column showing "2/3 ⚠️" (NW-3), label **"weak lines flagged before sending"**.
- Hold about 11 s, until the voiceover ends.

### 14b-4 · Out (0:23–0:26) · motion graphic
- The browser card shrinks back into the MCP node of the diagram, in reverse of 14b-1.
- The full diagram returns at 100% for about 0.8 s.
- Then play the **existing end-card transition** as it is now.

---

## 3. Voiceover for 14b (record and drop in)

Same voice and tone as the rest. About 60 words, so roughly 22 s at the current pace.

> **[14b-1/2]** "And because Countersign exposes its tools through Atlassian's MCP server, an agency's own AI can use them, here, Claude, in plain English."
>
> **[14b-3]** "Ask what you delivered this month, and it comes back with every line and the proof behind it — and it flags the weak lines, like an unmet acceptance criterion, before anything goes to the client."

**Captions:** burn these in to match the existing caption style (bottom-centre pill), split per sentence. Update the `.srt` too.

---

## 4. No other changes, except two checks

1. **The end card is unchanged.** It still reads *usecountersign.vercel.app* and *github.com/blockchaincali/countersign*. Just shift it later.
2. **Music:** confirm the track is royalty-free (e.g. YouTube Audio Library). The Codegeist rules bar copyrighted music used without permission.

## 5. Export

- 1920×1080, 30 fps, H.264, AAC 48 kHz, same loudness as v1.
- File name: `Countersign_Demo_1080p_v2.mp4`.
- Re-upload to YouTube as **Public**, with the same title and description. Add one chapter line, and shift the two after it by about +26 s:
  - `2:47 Ask Claude via Atlassian MCP`
  - `3:13 Try it`
