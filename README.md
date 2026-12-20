# Countersign

**Your client signs off on the work, not the hours.**

Countersign is an Atlassian Forge app for agencies, studios, consultancies and freelancers who deliver client work in Jira. At the end of a month or milestone it turns finished work into an **acceptance pack**: one line per deliverable, each with the proof behind it. The client reviews the pack in the **Jira Service Management customer portal**, accepts or disputes each line, and countersigns. Disputes become Jira work items in the client's own words, and accepted work exports straight to an invoice.

Built for **Atlassian Codegeist 2026** · Category: **Apps for Business Teams**.

**▶ Demo video:** https://youtu.be/gP6AOKOWO48 · **Live site:** https://usecountersign.vercel.app · **Install on Jira:** [installation link](https://developer.atlassian.com/console/install/73f9c625-d562-4184-b9e3-9b750bab7dec?signature=AYABeCkx95OmQF9gEvVGG217Z8UAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBQfXg1d%2FeK1ZR2hNBHn2qIAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDF1IZhIqLPO1UW6C5QIBEIA77rN7tUJrJ9vOQ7K%2Fq97qeUCerMoaSTtDa7bStINErQDmrzt3E%2FVxcjvmV%2FhFbxyaEz%2FrHI9wFXnMjCgAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgENcxGqnt%2FeYJ2XgxYe3NHuAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMBgblo5hZvVkNLZ1eAgEQgDtqYAppa2LlQoRGh1Qs2vQ9BbHcpW2hlchHOtef4lOUpIsQacv4yrOxL29Xe8JigyrgR%2BEb4cUWxutmdwAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAWi7n6KbaZZN9l8gzSw9U4YAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAz9gx65aSgNnj%2FAXDACARCAOwkMhgJ%2BNxBOeuhruQgoepjy97sx1y1h%2Ff2BdFBLIaIGVF%2FAVJk5dKc51CcLJ7VfJDTmOZld8waC8JEPAgAAAAAMAAAQAAAAAAAAAAAAAAAAAE0cd6If8gs%2B1qaZ15NYmRb%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADKSd%2BElO%2BEjoXR9VwrwojslDFuRhg%2FTsolSLhYkjWQ3FFW6098TZXejghJQm6xdUTby7H%2Bzu9qUJuEX6dNKnmJUFDs%3D&product=jira) · **Test guide:** [TESTING.md](TESTING.md)

![The client's acceptance pack in the customer portal](site/assets/client-portal.png)

## Why

Service teams already track client work in Jira. Getting paid for it still happens in spreadsheets, PDFs and email threads: "what exactly did we get for this invoice?" Hours are a guess to a client; delivered work is evidence. Countersign puts the evidence in front of the person who approves the spend, where they already raise requests, and records exactly what they agreed to.

## How it works

| Where | What happens |
| --- | --- |
| **Jira project page** (agency) | Pick a month. Countersign gathers every work item resolved in a Done status, with its proof, logged hours and price. Edit the client-facing wording, remove lines, then send. Lines lock once sent. |
| **JSM customer portal** (client) | The pack is raised as a request on the client's behalf, so no Jira licence is needed. The client opens the proof for each line, accepts or disputes it (a dispute needs a reason), and countersigns by typing their name. |
| **Work item panel** (agency) | Shows whether the client accepted or disputed that item, their note, and the follow-up work item. |
| **Rovo agent** | "What did we deliver last month, with proof?", "Draft an acceptance pack for December", "What has the client accepted but we haven't invoiced?" |
| **Atlassian MCP** (`rovo:mcp`) | The same five tools for outside AI clients such as Claude or Cursor. See [`app/skills/countersign-acceptance/SKILL.md`](app/skills/countersign-acceptance/SKILL.md). |

### The proof behind each line

For every finished work item Countersign merges and de-duplicates:

- **Teamwork Graph**: pull requests, repositories, deployments and designs linked to the work item (`jiraWorkItemDevelopmentArtifacts`, read as the user).
- **Jira**: remote links, links in the description and comments (Loom walkthroughs, Confluence pages, Figma, preview deployments), and **acceptance criteria** read from checklists or an "Acceptance criteria" section.
- **Logged time**, rounded to the quarter hour, priced by an hourly rate or a fixed fee per deliverable.

Each line gets a proof score (code, show-and-tell, criteria). Before sending, Countersign warns about lines with no proof, because those are the ones clients dispute.

### What the countersignature means

When the pack is sent, Countersign records a SHA-256 fingerprint of exactly what the client will see: deliverables, wording, hours, amounts and proof links. The client can countersign only when every line has a decision, and only if the pack still matches that fingerprint. The seal stores the signer's name, the time, the fingerprint and the accepted total. A public summary comment is added to the request, and every disputed line becomes a work item labelled `countersign-dispute`, linked to the original.

## Design choices

- **Runs on Atlassian.** No external servers, no outbound calls, no Forge LLM. Packs live in Forge storage on the customer's site.
- **People decide; the agent drafts.** The Rovo agent and MCP tools are read-only, except `draft-acceptance-pack`, which only creates a private draft. Sending to a client is a person's decision, made on the Countersign page with an explicit confirmation.
- **Least surprise for the client.** The portal panel shows only what the client needs: no agency account ids, no internal settings. Only the request's reporter or participants can decide or sign; anyone else sees a read-only pack.
- **Agency permissions apply.** Jira and Teamwork Graph reads run as the person using the app.

## Try it in three minutes

See [TESTING.md](TESTING.md). In short: install, open **Countersign** in a project's sidebar, click **Try it with sample deliverables**, draft the pack, send it to your own portal, and countersign it as the client.

## Repository

| Path | What it holds |
| --- | --- |
| `app/manifest.yml` | Forge modules: project page, work item panel, JSM portal panel, Rovo agent, skill, actions, `rovo:mcp` |
| `app/src/lib/` | Pure, unit-tested logic: proof extraction, pricing, decisions, the seal, CSV export |
| `app/src/services/` | Jira, Jira Service Management, Teamwork Graph and storage clients |
| `app/src/core.js` | Workflows shared by the UI and the agent |
| `app/static/ui/` | The custom UI (React), one bundle for all three screens |
| `app/test/` | `node --test` suites |
| `site/` | Public website, privacy policy and terms |

```bash
cd app
npm install
npm test            # unit tests
npm run ship        # build the UI, forge deploy, forge install --upgrade
```

## Licence

MIT. See [LICENSE](LICENSE). Privacy: [PRIVACY.md](PRIVACY.md). Terms: [TERMS.md](TERMS.md).
