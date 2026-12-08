---
name: web-and-business-systems-repos
description: Verified free/open-source GitHub repos for building websites, admin dashboards, CRM/ERP/invoicing/management systems and AI-built sites. Use when starting a client website or a business management system.
---

# Websites and Business Management Systems
Verified via GitHub search API on 2026-12-08. Re-check license/activity before adopting.

## ERP / CRM / accounting (use as base, fork, or reference)
- odoo/odoo (56k, mixed license) - full business suite
- frappe/erpnext (GPL-3.0, 42k) - ERP incl. accounting, HR, inventory
- twentyhq/twenty (62k) - modern CRM, Salesforce alternative
- aureuserp/aureuserp (MIT, 12k) - ERP on Laravel
- idurar/idurar-erp-crm (AGPL, 9k) - Node.js + React ERP/CRM/invoicing
- krayin/laravel-crm (MIT, 24k) - CRM on Laravel
- Dolibarr/dolibarr (GPL-3.0, 8k), akaunting/akaunting (10k), bigcapitalhq/bigcapital (AGPL, 4k), InvoicePlane/InvoicePlane (3k), kimai/kimai (AGPL, 5k time tracking)
- nocobase/nocobase (25k) and appsmithorg/appsmith (Apache-2.0, 41k) - low-code business systems / internal tools; fastest route for small custom clients
- Django-CRM/Django-CRM (MIT, 2.5k) - small Django CRM

License note: AGPL means if you host a modified version for a client, you must offer them the source. MIT/Apache are safest for resale.

## Admin dashboards / UI kits
- satnaing/shadcn-admin (MIT, 17k), marmelab/react-admin (MIT, 27k), tabler/tabler (MIT, 42k), ColorlibHQ/AdminLTE (MIT, 46k), vbenjs/vue-vben-admin (MIT, 34k)
- magicuidesign/magicui (MIT, 24k) - animated landing components; birobirobiro/awesome-shadcn-ui (20k) - index

## Full-stack starters
- fastapi/full-stack-fastapi-template (MIT, 46k), nextjs/saas-starter (MIT, 16k), kriasoft/react-starter-kit (MIT, 24k), vercel/chatbot (21k)

## Website builders / CMS / AI site cloning
- GrapesJS/grapesjs (26k), givanz/VvvebJs (Apache-2.0, 9k), webstudio-is/webstudio (AGPL, 9k), microweber/microweber (MIT, 3k), getgrav/grav (MIT, 16k), HugoBlox/kit (MIT, 10k, AI-built Markdown sites), halo-dev/halo (GPL-3.0, 41k)
- JCodesMore/ai-website-cloner-template (MIT, 41k) - cloning a site is only for sites the client owns or has permission to rebuild

- See also skill self-hosted-business-stack (Twenty, Chatwoot, Medusa, ERPNext, listmonk, Plausible with verified commands)

## Skills already installed for this
ui-ux-pro-max, banner-design, mkt-seo-audit, mkt-copywriting, plus built-ins: frontend-design, web-artifacts-builder, brand-landingpage, ecc:nextjs-turbopack, hostinger connector (deploy).

## Workflow
1. Client needs a site: static/landing -> frontend-design or ui-ux-pro-max + deploy via Hostinger connector.
2. Client needs a system (orders, customers, invoices): start with nocobase/appsmith or a Laravel/Django base above; confirm license; do not reinvent auth/billing.
3. Never put client secrets in the repo; use env vars.
