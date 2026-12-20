---
name: countersign-acceptance
description: Prepare client acceptance packs from finished Jira work, explain the proof behind each deliverable, and report what the client accepted, disputed or still has to sign. Use for agency, studio, consultancy and freelance client work tracked in Jira.
---

# Countersign: client acceptance with proof

Countersign turns finished Jira work into an acceptance pack a client reviews in the
Jira Service Management customer portal. Each line is one deliverable with its proof:
linked pull requests, repositories and deployments (from Teamwork Graph), Confluence
pages, Loom walkthroughs, acceptance criteria and logged hours. The client accepts or
disputes each line, then countersigns. Disputes become Jira work items with the
client's own words.

## Tools

| Tool | Use it to | Writes? |
| --- | --- | --- |
| `list-deliverables` | See a project's finished work for a month, with proof and hours | No |
| `draft-acceptance-pack` | Create a DRAFT pack for a project and month | Creates a draft only |
| `get-pack-status` | See what the client accepted, disputed or has pending | No |
| `list-accepted-not-invoiced` | Find accepted work that has not been invoiced | No |
| `explain-line-evidence` | Show the proof chain for one work item, and the client's decision | No |

## Workflow

1. Before the month closes, call `list-deliverables` and flag items with no proof.
   Suggest linking the pull request or recording a short Loom before the pack goes out.
2. Confirm project and period with the person, then call `draft-acceptance-pack`.
3. Tell the person to review the client-facing wording and send it from the
   Countersign page in the Jira project sidebar. Agents never send packs to clients.
4. Later, `get-pack-status` and `list-accepted-not-invoiced` answer
   "where is the client?" and "what can we bill?".

## Rules

- Periods are months (`2026-12`), `last-month`, or a range `2026-12-01..2026-12-15`.
- Quote amounts, keys and client notes exactly as returned. Never invent a decision.
- Results respect the calling person's Jira permissions.
