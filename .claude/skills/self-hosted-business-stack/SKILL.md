---
name: self-hosted-business-stack
description: Free self-hosted business stack (Twenty CRM, Chatwoot support inbox, Medusa e-commerce, ERPNext accounting/inventory, listmonk newsletters, Plausible analytics) with verified docker commands, ports, licenses and port-conflict warnings. Use when a client needs a CRM, support desk, online shop, ERP, email list or web analytics.
---

# Self-hosted business stack (6 departments)
Commands and ports below were read from each repo's own files on 2026-12-08 unless marked UNVERIFIED. The source guide Shahin mentioned was not attached, so the "4-day plan" is not reproduced. All need Docker (except Medusa: Node.js) on a server or local machine; the Claude cloud container is not a place to run them for clients.
GitHub stars were not verified (API blocked for these repos in the session).

| Dept | Repo | License | Start | Default port |
|---|---|---|---|---|
| CRM | twentyhq/twenty | AGPL-3.0 (mostly) | compose file in `packages/twenty-docker/`; set `SERVER_URL`, `APP_SECRET`, `PG_DATABASE_PASSWORD` | 3000 |
| Support inbox | chatwoot/chatwoot | MIT-style with some non-MIT parts (read LICENSE) | `docker-compose.production.yaml`; copy `.env.example` to `.env`, set `SECRET_KEY_BASE`, `POSTGRES_PASSWORD`, `FRONTEND_URL` | 3000 (bound to 127.0.0.1) |
| E-commerce | medusajs/medusa | not checked | `npx create-medusa-app@latest <store-name>` (from the guide, UNVERIFIED here) | admin/API port UNVERIFIED |
| ERP | frappe/erpnext via frappe/frappe_docker (MIT) | GPL-3.0 per earlier search | demo: `docker compose -f pwd.yml up -d`, wait a few minutes, open :8080, login Administrator/admin. pwd.yml is demo only, not production | 8080 |
| Newsletter | knadh/listmonk | AGPL-3.0 | `curl -LO https://github.com/knadh/listmonk/raw/master/docker-compose.yml && docker compose up -d`; optionally set `LISTMONK_ADMIN_USER`/`LISTMONK_ADMIN_PASSWORD` first | 9000 |
| Analytics | plausible/community-edition (MIT) | MIT | write `.env` with `BASE_URL=https://your-domain` and `SECRET_KEY_BASE=$(openssl rand -base64 48)` (64+ bytes), then `docker compose up -d`; needs a DNS name for automatic Let's Encrypt | 80/443 via its proxy, UNVERIFIED |

## Port conflicts when running several on one machine
- Twenty and Chatwoot both use 3000 -> change one host port (`"3001:3000"`).
- listmonk uses 9000; Medusa commonly uses 9000 too (UNVERIFIED) -> remap one.
- Put them behind one reverse proxy (Caddy/Nginx) with a subdomain each: crm., help., shop., erp., news., stats.

## Rules
1. Change every default password (ERPNext demo admin/admin, Twenty postgres/postgres defaults) before exposing to the internet.
2. Secrets go in `.env`, never committed.
3. AGPL (Twenty, listmonk): if you host a modified copy for a client, you must offer them the source; unmodified use is fine.
4. Production ERPNext: use the compose overrides in frappe_docker, not pwd.yml.
5. Before promising a client a timeline, test the install on a throwaway server first.
