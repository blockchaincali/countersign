# Countersign: Devpost submission

**Project title:** Countersign: client sign-off and acceptance packs for agencies

**Links**
- Demo video: https://youtu.be/gP6AOKOWO48
- Website and live demo: https://usecountersign.vercel.app
- Source code (MIT): https://github.com/blockchaincali/countersign
- Install and test guide: https://github.com/blockchaincali/countersign/blob/main/TESTING.md
- Installation link: https://developer.atlassian.com/console/install/73f9c625-d562-4184-b9e3-9b750bab7dec?signature=AYABeCkx95OmQF9gEvVGG217Z8UAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBQfXg1d%2FeK1ZR2hNBHn2qIAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDF1IZhIqLPO1UW6C5QIBEIA77rN7tUJrJ9vOQ7K%2Fq97qeUCerMoaSTtDa7bStINErQDmrzt3E%2FVxcjvmV%2FhFbxyaEz%2FrHI9wFXnMjCgAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgENcxGqnt%2FeYJ2XgxYe3NHuAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMBgblo5hZvVkNLZ1eAgEQgDtqYAppa2LlQoRGh1Qs2vQ9BbHcpW2hlchHOtef4lOUpIsQacv4yrOxL29Xe8JigyrgR%2BEb4cUWxutmdwAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAWi7n6KbaZZN9l8gzSw9U4YAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAz9gx65aSgNnj%2FAXDACARCAOwkMhgJ%2BNxBOeuhruQgoepjy97sx1y1h%2Ff2BdFBLIaIGVF%2FAVJk5dKc51CcLJ7VfJDTmOZld8waC8JEPAgAAAAAMAAAQAAAAAAAAAAAAAAAAAE0cd6If8gs%2B1qaZ15NYmRb%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADKSd%2BElO%2BEjoXR9VwrwojslDFuRhg%2FTsolSLhYkjWQ3FFW6098TZXejghJQm6xdUTby7H%2Bzu9qUJuEX6dNKnmJUFDs%3D&product=jira
- Forge App ID: `ari:cloud:ecosystem::app/73f9c625-d562-4184-b9e3-9b750bab7dec`

**Tagline:** Your client signs off on the work, not the hours.

**Category:** Apps for Business Teams
**Bonus prize:** Best app with Atlassian MCP (`rovo:mcp` with five tools and an open `SKILL.md`; also uses `rovo:agent` with reusable actions and a `rovo:skill`, and the Teamwork Graph API)

## Inspiration

I've freelanced as a technical writer since 2021 and now lead product at a small commerce startup. On both sides of the table, the same conversation comes up at month end: *"What exactly did we get for this invoice?"* The work is all in Jira. The proof is scattered across pull requests, Loom recordings and Confluence pages. The sign-off happens in a PDF, an email thread or a spreadsheet, and when the client disagrees with one line, the whole invoice waits.

Agencies, studios, consultancies and Atlassian Solution Partners run client work in Jira every day. Their clients are the people who approve the spend, and they are almost never Jira users.

## What it does

Countersign turns a month of finished Jira work into an **acceptance pack**, one line per deliverable, each with its proof. The client reviews it in the **Jira Service Management customer portal**, accepts or disputes each line, and countersigns.

- **Gather (agency, Jira project page).** Pick a month. Countersign collects every work item resolved in a Done status and merges its proof: pull requests, repositories and deployments from the **Teamwork Graph**, Loom walkthroughs, Confluence pages and designs linked on the item, and acceptance criteria read from checklists. Logged time is priced by rate or fixed fee. A proof score flags the lines clients dispute most: the ones with no proof.
- **Review (client, customer portal).** The pack is raised on the client's behalf, so they need no Jira licence. They open the proof, accept or dispute each line (a dispute needs a reason), and see the total update live.
- **Countersign.** The client types their name. The seal records signer, time, accepted total and a SHA-256 fingerprint of exactly what was sent. Lines lock when sent, and a pack changed after sending cannot be signed.
- **Close the loop.** Each disputed line becomes a Jira work item in the client's own words, linked to the original. A public summary is posted on the request. Accepted lines export to an invoice CSV with links to the proof, and are marked as invoiced.
- **Ask Rovo.** "What did we deliver last month, with proof?" "Draft the December pack." "What has the client accepted that we haven't invoiced?" The agent drafts; only a person sends.
- **Use it from any AI client.** The same five tools are exposed through `rovo:mcp`, with an open `SKILL.md`, so an agency's Claude or Cursor can check acceptance before raising an invoice.

## How it meets the technology requirement

Countersign is built entirely on **Atlassian Forge** and is eligible for **Runs on Atlassian**: no servers of its own, no egress, data kept in Forge storage (KVS).

- **Jira:** `jira:projectPage` (agency workspace) and `jira:issueContext` (client decision on each work item), using the Jira REST API through `@forge/api` as the user.
- **Jira Service Management:** `jiraServiceManagement:portalRequestDetail` with `unlicensedAccess` for customers, so clients review and countersign without a Jira licence. Requests are raised on the client's behalf with the JSM REST API.
- **Teamwork Graph:** reads development artifacts (pull requests, repositories, deployments, commits, builds, designs) for each work item through `requestTeamworkGraph`, with the per-object `read:graph:*` scopes.
- **Rovo:** a `rovo:agent` with five reusable `action` modules and a `rovo:skill`, so the agent can list deliverables, draft a pack, check status, find accepted-but-not-invoiced lines and explain a line's proof. The agent drafts; only a person sends.
- **Atlassian MCP:** the same five tools exposed through `rovo:mcp`, with an open `SKILL.md` for Claude, Cursor and other AI clients.

## Bonus prize: Best app with Atlassian MCP

Countersign exposes its five tools through the Atlassian MCP server with the `rovo:mcp` module, so an agency's own AI client (Claude, Cursor or any MCP client) can work with acceptance packs without opening Jira:

| Tool | What it does |
|---|---|
| `list-deliverables` | Finished work items for a project and month, each with its proof and proof score |
| `draft-acceptance-pack` | Drafts a pack (never sends: only a person can send it to a client) |
| `get-pack-status` | Who has accepted, disputed or countersigned, with totals |
| `list-accepted-not-invoiced` | Accepted lines that haven't been invoiced yet, ready for billing |
| `explain-line-evidence` | The proof behind one line, in plain words |

An open skill file, [`app/skills/countersign-acceptance/SKILL.md`](https://github.com/blockchaincali/countersign/blob/main/app/skills/countersign-acceptance/SKILL.md), tells third-party agents when to call each tool and the rules to follow (drafts only, quote the client's words on disputes, check acceptance before invoicing). The same actions power the in-product Rovo agent, so Rovo and outside AI clients share one implementation. Admins turn the tools on under **Atlassian Administration → Apps → Sites → your site → Connected apps → Countersign → View app details → Tools → Enable tools** (see TESTING.md, step 6). Then add `https://mcp.atlassian.com/forge/73f9c625-d562-4184-b9e3-9b750bab7dec` as a remote MCP server in your AI client (for example Claude: Settings → Connectors → Add custom connector) and approve the Atlassian consent screen.

## How we built it

- **Forge, Runs on Atlassian:** no servers of our own, no outbound calls, no Forge LLM. Packs live in Forge storage.
- **Modules:** `jira:projectPage`, `jira:issueContext`, `jiraServiceManagement:portalRequestDetail` (with `unlicensedAccess` for customers), `rovo:agent`, five `action`s, `rovo:skill`, `rovo:mcp`.
- **Teamwork Graph:** `jiraWorkItemDevelopmentArtifacts`, called with `requestTeamworkGraph` as the user, with per-object read scopes. When the graph has no answer, proof still comes from Jira, and the app says so.
- **Custom UI (React):** one bundle for all three screens, following Jira's light and dark themes.
- **Tested:** pure logic in `src/lib` (proof extraction, pricing, decisions, the seal, CSV safety) plus an end-to-end flow test against in-memory Jira, JSM, Teamwork Graph and storage.

## Challenges

- **Trust in both directions.** The client must see exactly what the agency sent, and the agency must know the signature covers exactly that. We fingerprint the pack's content at send time, lock the lines, and refuse to seal a pack that no longer matches.
- **The client isn't a Jira user.** The portal panel runs for customers. Decisions are checked against the request's reporter and participants, and the portal view never sees agency-internal ids.
- **Proof is everywhere.** A pull request can arrive through the Teamwork Graph, a remote link, a smart link in the description, or a comment. We merge and de-duplicate them, rank by kind, and read acceptance criteria from checklists.

## What we learned

The most useful AI in this app is the one that knows when not to act. The agent can tell you everything about a pack and draft one, but sending a pack or signing one is always a person's decision.

## What's next

- A Confluence "statement of work" link, so lines can be checked against what was promised.
- Milestone packs (an epic instead of a month), and partial invoicing per milestone.
- A Teamwork Graph connector, so external time and billing systems join the same picture.

## Try it

[TESTING.md](https://github.com/blockchaincali/countersign/blob/main/TESTING.md): install, open Countersign in a project, click **Try it with sample deliverables**, draft, send to your portal, countersign as the client.

## Built with

Atlassian Forge · Jira · Jira Service Management · Rovo · Atlassian MCP · Teamwork Graph · React · Vite · Node.js
