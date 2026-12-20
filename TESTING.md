# Testing Countersign

Countersign needs a site with **Jira** and **Jira Service Management**. Rovo is needed only for the agent; everything else works without it. A Forge demo site (`forge site provision`) has all three.

## 1. Install

Open the [installation link](https://developer.atlassian.com/console/install/73f9c625-d562-4184-b9e3-9b750bab7dec?signature=AYABeCkx95OmQF9gEvVGG217Z8UAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucBQfXg1d%2FeK1ZR2hNBHn2qIAAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDF1IZhIqLPO1UW6C5QIBEIA77rN7tUJrJ9vOQ7K%2Fq97qeUCerMoaSTtDa7bStINErQDmrzt3E%2FVxcjvmV%2FhFbxyaEz%2FrHI9wFXnMjCgAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgENcxGqnt%2FeYJ2XgxYe3NHuAAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMBgblo5hZvVkNLZ1eAgEQgDtqYAppa2LlQoRGh1Qs2vQ9BbHcpW2hlchHOtef4lOUpIsQacv4yrOxL29Xe8JigyrgR%2BEb4cUWxutmdwAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAWi7n6KbaZZN9l8gzSw9U4YAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAz9gx65aSgNnj%2FAXDACARCAOwkMhgJ%2BNxBOeuhruQgoepjy97sx1y1h%2Ff2BdFBLIaIGVF%2FAVJk5dKc51CcLJ7VfJDTmOZld8waC8JEPAgAAAAAMAAAQAAAAAAAAAAAAAAAAAE0cd6If8gs%2B1qaZ15NYmRb%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADKSd%2BElO%2BEjoXR9VwrwojslDFuRhg%2FTsolSLhYkjWQ3FFW6098TZXejghJQm6xdUTby7H%2Bzu9qUJuEX6dNKnmJUFDs%3D&product=jira) and install on your Jira site. Approve the scopes: they include read-only Teamwork Graph scopes, which need an org admin.

## 2. Make some finished work (one click)

1. Open any Jira project you can create work items in. In the sidebar, open **Apps → Countersign**.
2. If nothing was finished this month, click **Try it with sample deliverables**. Countersign creates six work items labelled `countersign-sample`, with links, acceptance criteria and logged time, and moves them to Done. (If your workflow does not allow that, the page tells you which items to move.)
3. The month's deliverables appear with their proof. One has no proof on purpose: see the warning.

## 3. Draft and send

1. Click **Draft the pack**. Edit a line's client-facing wording or amount; remove a line if you like.
2. Use **What the client sees** to preview the portal view.
3. Under **Send to your client**, choose a service space and request type, and enter an email address you can open as a customer (a second account, or a `+client` alias of your own).
4. Click **Review and send**, then **Yes, send it**. The lines lock and the pack becomes a request in the portal.

## 4. Be the client

1. Open the request in the customer portal as that customer (the request's portal link).
   - **No email arriving?** Forge demo sites made with `forge site provision` have outgoing mail switched off (Jira admin → System → Outgoing mail). Either turn it on, or skip email: open the request in Jira, add yourself under **Request participants**, then click **View request in portal**.
2. In **Acceptance pack**, open some proof, accept most lines, dispute one with a reason.
3. Type your name, tick the box and **Countersign**.

## 5. Back at the agency

- The pack shows **Countersigned**, the signature certificate and the fingerprint.
- Each disputed line has a new work item labelled `countersign-dispute`, linked to the original, with the client's words.
- Open a sample work item: the **Countersign** panel shows the client's decision.
- **Export and mark invoiced** downloads a CSV of accepted lines with links to the proof.

## 6. Rovo and MCP

In Rovo Chat, choose the **Countersign** agent and try:

- "What did we deliver in this project this month, with proof?"
- "What has the client accepted but we haven't invoiced yet?"
- "Which lines did the client dispute, and why?"

For outside AI clients, an admin turns on the app's tools under **Atlassian Administration → Apps → Sites → your site → Connected apps → Countersign → View app details → Tools → Enable tools**. The tools are described in `app/skills/countersign-acceptance/SKILL.md`. Then add `https://mcp.atlassian.com/forge/73f9c625-d562-4184-b9e3-9b750bab7dec` as a remote MCP server in your AI client (for example Claude: Settings → Connectors → Add custom connector) and approve the Atlassian consent screen.

## Running the tests

```bash
cd app && npm install && npm test
```
