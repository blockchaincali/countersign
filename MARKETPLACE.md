# Marketplace listing kit

Everything to paste into the Atlassian Marketplace listing for a free Forge app.

## Listing basics

- **App name:** Countersign
- **Tagline (≤ 90 chars):** Client sign-off for Jira work: every line with proof, countersigned in your portal
- **Hosting / framework:** Cloud · Forge · Free
- **Category:** Project management; Time tracking & billing (closest available)
- **Compatible products:** Jira (required), Jira Service Management (required for client sign-off)
- **Support:** https://github.com/blockchaincali/countersign/issues · caleb@shopswiftpay.com
- **Privacy policy:** https://usecountersign.vercel.app/privacy.html
- **Terms (EULA):** https://usecountersign.vercel.app/terms.html
- **Documentation:** https://github.com/blockchaincali/countersign/blob/main/TESTING.md
- **Source code:** https://github.com/blockchaincali/countersign
- **Website:** https://usecountersign.vercel.app
- **Demo video:** https://youtu.be/eNliEpR1gsw

## Summary (≤ 250 chars)

Countersign turns a month of finished Jira work into an acceptance pack, with the proof behind every line. Your client accepts, disputes and countersigns in the Jira Service Management portal, and accepted work exports to an invoice.

## Highlights

1. **Every line with its receipts.** Pull requests and deployments from Teamwork Graph, Loom walkthroughs, Confluence pages and acceptance criteria, gathered automatically. Lines with no proof are flagged before you send.
2. **Your client signs where they already ask for help.** The pack is raised in your customer portal on the client's behalf: no Jira licence needed. They accept or dispute each line and countersign by name.
3. **Disputes become work, accepted lines become invoices.** Each dispute is a linked work item in the client's own words. Accepted lines export to CSV with links to the proof.

## Security and data (answers for the review questionnaire)

- Runs on Atlassian: no remote backend, no egress (`permissions.external` is empty), no Forge LLM.
- Data stored: acceptance packs and project settings in Forge KVS on the customer's site. No personal data leaves Atlassian.
- Authentication: Forge platform only. Jira and Teamwork Graph reads run as the user. Writes as the app happen only for dispute work items and the request summary comment when a client countersigns.
- Portal access: decisions are allowed only for the request's reporter or participants.
- Data residency: inherits Forge storage residency for the site.

## Screenshots (in `site/assets/`)

1. `client-portal.png`: the client reviewing deliverables with proof
2. `agency-draft.png`: the agency's monthly view with proof chips and the no-proof warning
3. `agency-pack.png`: a pack with client decisions and the dispute note
4. `client-signed.png`: the countersigned certificate with fingerprint

## Steps to submit

1. Create a Marketplace partner profile (partner portal), free.
2. `forge deploy -e production`, then in the Developer Console: **Distribution → Sharing: on**.
3. Marketplace → **Create listing → Forge app → Countersign (production)**. Paste the fields above and upload the screenshots.
4. Submit for approval. Copy the **review ticket link** (ECOHELP-…) into the Devpost bonus field.
