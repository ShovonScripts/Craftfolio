# 08 — cPanel Deployment Guide

This guide explains how to deploy a single-tenant **CraftFolio** instance onto a buyer's **cPanel** hosting.

---

## 1. Prerequisites on Buyer's cPanel

- **PHP**: 8.2 or 8.3 with extensions `pdo_mysql`, `mbstring`, `openssl`, `tokenizer`, `xml`, `ctype`, `json`, `gd` (for WebP image variants & BlurHash)
- **Database**: MySQL 8.0+ or MariaDB 10.6+
- **Node.js**: Node 20+ via cPanel **Setup Node.js App**
- **SSL**: Free AutoSSL / Let's Encrypt enabled on both `buyerdomain.com` and `api.buyerdomain.com`

---

## 2. Create Database in cPanel

1. Open **MySQL® Databases** in cPanel.
2. Create a database (e.g., `cpaneluser_craftfolio`).
3. Create a MySQL user with a strong password and grant **ALL PRIVILEGES** on that database.

---

## 3. Deploy Backend (`/backend` → `api.buyerdomain.com`)

1. In cPanel **Domains**, create subdomain `api.buyerdomain.com` with Document Root pointing to `/home/<cpaneluser>/craftfolio/backend/public`.
2. Upload the packaged `backend/` directory to `/home/<cpaneluser>/craftfolio/backend`.

### Option A — Non-CLI Web Installer (Recommended for shared cPanel without Terminal)
1. Ensure `backend/.env` is writable (or copy `.env.example` to `.env` in cPanel File Manager).
2. Open `https://api.buyerdomain.com/install` in your browser.
3. Verify PHP extensions and folder permissions, enter your MySQL database credentials and click **Test Database Connection**, fill in your domain URLs, optional SMTP, and owner account details, then click **Install CraftFolio**.
4. The installer automatically generates `APP_KEY`, writes `.env`, runs migrations & seeders, links storage, provisions your portfolio, locks itself (`storage/app/craftfolio.installed`), and outputs the exact `frontend/.env.local` and Cron snippets to paste into cPanel.

### Option B — CLI / cPanel Terminal Setup
1. Copy `.env.example` to `.env` and set:
   ```dotenv
   APP_ENV=production
   APP_DEBUG=false
   APP_URL=https://api.buyerdomain.com
   FRONTEND_URL=https://buyerdomain.com
   REVALIDATE_SECRET=<generate-a-long-random-secret>

   SANCTUM_STATEFUL_DOMAINS=buyerdomain.com,www.buyerdomain.com
   SESSION_DOMAIN=.buyerdomain.com

   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=cpaneluser_craftfolio
   DB_USERNAME=cpaneluser_dbuser
   DB_PASSWORD=<db-password>

   QUEUE_CONNECTION=database
   CACHE_STORE=file
   FILESYSTEM_DISK=public

   MAIL_MAILER=smtp
   MAIL_HOST=mail.buyerdomain.com
   MAIL_PORT=465
   MAIL_USERNAME=hello@buyerdomain.com
   MAIL_PASSWORD=<email-password>
   MAIL_ENCRYPTION=smtps
   MAIL_FROM_ADDRESS="hello@buyerdomain.com"
   ```
4. Via cPanel **Terminal** (or SSH):
   ```bash
   cd ~/craftfolio/backend
   php artisan key:generate --force
   php artisan migrate --force
   php artisan storage:link
   php artisan craftfolio:setup \
     --name="Buyer Name" \
     --email="buyer@buyerdomain.com" \
     --password="TemporaryStrongPassword!" \
     --niche="video_editor" \
     --theme="noir" \
     --with-starter-pack
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```

---

## 4. Configure cPanel Cron Jobs (Required for Image Processing & Emails)

In cPanel **Cron Jobs**, add these two every-minute (`* * * * *`) jobs:

```bash
* * * * * cd /home/<cpaneluser>/craftfolio/backend && /usr/local/bin/php artisan schedule:run >> /dev/null 2>&1
* * * * * cd /home/<cpaneluser>/craftfolio/backend && /usr/local/bin/php artisan queue:work --stop-when-empty --max-time=50 >> /dev/null 2>&1
```

---

## 5. Deploy Frontend (`/frontend` → `buyerdomain.com`)

1. Upload the packaged `frontend/` directory to `/home/<cpaneluser>/craftfolio/frontend`.
2. Create `/home/<cpaneluser>/craftfolio/frontend/.env.local`:
   ```dotenv
   NEXT_PUBLIC_API_URL=https://api.buyerdomain.com
   NEXT_PUBLIC_SITE_URL=https://buyerdomain.com
   REVALIDATE_SECRET=<same-secret-as-backend>
   ```
3. In cPanel **Setup Node.js App**:
   - **Node.js version**: 20.x or 22.x
   - **Application mode**: Production
   - **Application root**: `craftfolio/frontend`
   - **Application URL**: `buyerdomain.com`
   - **Application startup file**: `node_modules/next/dist/bin/next` (or set `npm run start` via custom startup script)
4. Run `npm ci --omit=dev` (or upload pre-built `.next` + `node_modules`) and restart the Node.js app.

---

## 6. Post-Deploy Verification Checklist

- [ ] `https://api.buyerdomain.com/api/v1/health` returns `{"data":{"status":"ok","version":"v1"}}`
- [ ] `https://buyerdomain.com/login` signs in with buyer credentials
- [ ] Uploading an image creates WebP variants in `backend/storage/app/public/` after cron runs
- [ ] Clicking **Publish site** in `/dashboard` makes `https://buyerdomain.com/` live immediately
- [ ] Submitting the contact form delivers an email to the buyer's inbox
