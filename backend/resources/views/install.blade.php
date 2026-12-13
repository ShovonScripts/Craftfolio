<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>CraftFolio — cPanel Web Installer</title>
    <style>
        :root {
            --bg: #0a0a0b;
            --card: #141416;
            --fg: #f5f5f4;
            --muted: #a1a1aa;
            --border: #27272a;
            --accent: #e5b454;
            --accent-fg: #0a0a0b;
            --ok: #34d399;
            --err: #f87171;
        }
        * { box-sizing: border-box; }
        body {
            margin: 0;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
            background: var(--bg);
            color: var(--fg);
            line-height: 1.5;
            padding: 24px 16px 64px;
        }
        .wrap { max-width: 760px; margin: 0 auto; }
        .eyebrow {
            font-size: 12px;
            letter-spacing: 0.16em;
            text-transform: uppercase;
            color: var(--accent);
            font-weight: 600;
        }
        h1 { font-size: 28px; margin: 6px 0 8px; }
        .sub { color: var(--muted); font-size: 14px; margin: 0 0 24px; }
        .card {
            background: var(--card);
            border: 1px solid var(--border);
            border-radius: 14px;
            padding: 20px;
            margin-bottom: 16px;
        }
        h2 { font-size: 16px; margin: 0 0 12px; }
        .grid { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
        label { display: block; font-size: 12px; color: var(--muted); margin-bottom: 4px; }
        input, select {
            width: 100%;
            min-height: 44px;
            border-radius: 8px;
            border: 1px solid var(--border);
            background: var(--bg);
            color: var(--fg);
            padding: 0 12px;
            font-size: 14px;
        }
        input:focus, select:focus, button:focus {
            outline: 2px solid var(--accent);
            outline-offset: 2px;
        }
        .btn {
            min-height: 44px;
            border-radius: 999px;
            border: none;
            padding: 0 20px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            background: var(--accent);
            color: var(--accent-fg);
        }
        .btn-secondary {
            background: transparent;
            color: var(--fg);
            border: 1px solid var(--border);
        }
        .btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-top: 14px; }
        .pill {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            border: 1px solid var(--border);
            border-radius: 999px;
            padding: 4px 10px;
            font-size: 12px;
        }
        .ok { color: var(--ok); }
        .err { color: var(--err); }
        .alert {
            border-radius: 10px;
            padding: 12px 14px;
            font-size: 13px;
            margin-top: 12px;
        }
        .alert-ok { background: rgba(52, 211, 153, 0.12); border: 1px solid rgba(52, 211, 153, 0.35); }
        .alert-err { background: rgba(248, 113, 113, 0.12); border: 1px solid rgba(248, 113, 113, 0.35); }
        pre {
            background: #09090b;
            border: 1px solid var(--border);
            border-radius: 8px;
            padding: 12px;
            overflow-x: auto;
            font-size: 12px;
            color: #e4e4e7;
        }
        .checkbox-row { display: flex; align-items: center; gap: 8px; margin-top: 12px; font-size: 14px; }
        .checkbox-row input { width: 18px; height: 18px; min-height: auto; }
        .hidden { display: none; }
    </style>
</head>
<body>
<main class="wrap">
    <p class="eyebrow">CraftFolio</p>
    <h1>cPanel Web Installer</h1>
    <p class="sub">Configure your database, environment, and owner portfolio without SSH or CLI access.</p>

    @if ($installed)
        <div class="card">
            <h2>Already Installed</h2>
            <p class="sub" style="margin-bottom: 12px;">
                CraftFolio is already configured on this server. To protect your site, the web installer is locked.
            </p>
            <div class="row">
                <a href="{{ $defaults['frontend_url'] }}/login" class="btn" style="display:inline-flex;align-items:center;text-decoration:none;">
                    Open Owner Login
                </a>
                <a href="{{ $defaults['frontend_url'] }}" class="btn btn-secondary" style="display:inline-flex;align-items:center;text-decoration:none;">
                    View Portfolio
                </a>
            </div>
        </div>
    @else
        <div class="card">
            <h2>1. Server Requirements</h2>
            <p style="font-size:13px;color:var(--muted);margin:0 0 10px;">
                PHP {{ $requirements['php_version'] }} (required ≥ {{ $requirements['php_required'] }})
                — <strong class="{{ $requirements['php_ok'] ? 'ok' : 'err' }}">{{ $requirements['php_ok'] ? 'OK' : 'Upgrade PHP' }}</strong>
            </p>
            <div class="row" style="margin-top:8px;">
                @foreach ($requirements['extensions'] as $ext)
                    <span class="pill">
                        <span class="{{ $ext['loaded'] ? 'ok' : 'err' }}">{{ $ext['loaded'] ? '✓' : '✕' }}</span>
                        {{ $ext['name'] }}
                    </span>
                @endforeach
            </div>
            <div class="row" style="margin-top:10px;">
                @foreach ($requirements['permissions'] as $perm)
                    <span class="pill">
                        <span class="{{ $perm['writable'] ? 'ok' : 'err' }}">{{ $perm['writable'] ? '✓' : '✕' }}</span>
                        {{ $perm['path'] }}
                    </span>
                @endforeach
            </div>
        </div>

        <form id="install-form">
            <div class="card">
                <h2>2. MySQL / MariaDB Database</h2>
                <div class="grid">
                    <div>
                        <label for="db_host">Database Host</label>
                        <input id="db_host" value="127.0.0.1" required>
                    </div>
                    <div>
                        <label for="db_port">Port</label>
                        <input id="db_port" type="number" value="3306" required>
                    </div>
                    <div>
                        <label for="db_database">Database Name</label>
                        <input id="db_database" value="craftfolio" required>
                    </div>
                    <div>
                        <label for="db_username">Database Username</label>
                        <input id="db_username" value="root" required>
                    </div>
                    <div>
                        <label for="db_password">Database Password</label>
                        <input id="db_password" type="password">
                    </div>
                    <div>
                        <label for="db_collation">Collation</label>
                        <input id="db_collation" value="utf8mb4_unicode_ci" required>
                    </div>
                </div>
                <div class="row">
                    <button type="button" id="test-db-btn" class="btn btn-secondary">Test Database Connection</button>
                </div>
                <div id="db-feedback" role="status" class="hidden"></div>
            </div>

            <div class="card">
                <h2>3. Domains &amp; Mail (Optional)</h2>
                <div class="grid">
                    <div>
                        <label for="app_url">Backend API URL</label>
                        <input id="app_url" type="url" value="{{ $defaults['app_url'] }}" required>
                    </div>
                    <div>
                        <label for="frontend_url">Frontend Portfolio URL</label>
                        <input id="frontend_url" type="url" value="{{ $defaults['frontend_url'] }}" required>
                    </div>
                    <div>
                        <label for="revalidate_secret">Revalidate Secret (auto-generated if blank)</label>
                        <input id="revalidate_secret" placeholder="Leave blank to auto-generate">
                    </div>
                    <div>
                        <label for="mail_host">SMTP Host (optional)</label>
                        <input id="mail_host" placeholder="mail.yourdomain.com">
                    </div>
                    <div>
                        <label for="mail_port">SMTP Port</label>
                        <input id="mail_port" type="number" value="465">
                    </div>
                    <div>
                        <label for="mail_username">SMTP Username</label>
                        <input id="mail_username" placeholder="hello@yourdomain.com">
                    </div>
                    <div>
                        <label for="mail_password">SMTP Password</label>
                        <input id="mail_password" type="password">
                    </div>
                    <div>
                        <label for="mail_from_address">From Email</label>
                        <input id="mail_from_address" type="email" placeholder="hello@yourdomain.com">
                    </div>
                </div>
            </div>

            <div class="card">
                <h2>4. Owner Account &amp; Portfolio</h2>
                <div class="grid">
                    <div>
                        <label for="owner_name">Your Name / Studio</label>
                        <input id="owner_name" required placeholder="Alex Mercer">
                    </div>
                    <div>
                        <label for="owner_email">Owner Login Email</label>
                        <input id="owner_email" type="email" required placeholder="you@yourdomain.com">
                    </div>
                    <div>
                        <label for="owner_password">Owner Password (min 8 chars)</label>
                        <input id="owner_password" type="password" minlength="8" required>
                    </div>
                    <div>
                        <label for="headline">Portfolio Headline (optional)</label>
                        <input id="headline" placeholder="Cinematic Video Editor &amp; Colorist">
                    </div>
                    <div>
                        <label for="niche">Creative Niche</label>
                        <select id="niche">
                            @foreach ($niches as $niche)
                                <option value="{{ $niche['key'] }}">{{ $niche['label'] }}</option>
                            @endforeach
                        </select>
                    </div>
                    <div>
                        <label for="theme">Launch Theme</label>
                        <select id="theme">
                            @foreach ($themes as $theme)
                                <option value="{{ $theme['key'] }}">{{ $theme['name'] }}</option>
                            @endforeach
                        </select>
                    </div>
                </div>
                <label class="checkbox-row">
                    <input type="checkbox" id="include_starter_pack" checked>
                    <span>Include niche starter content pack (sample projects, services &amp; testimonials)</span>
                </label>
                <label class="checkbox-row">
                    <input type="checkbox" id="publish_now" checked>
                    <span>Publish portfolio immediately after install</span>
                </label>

                <div class="row">
                    <button type="submit" id="install-btn" class="btn">Install CraftFolio</button>
                </div>
                <div id="install-feedback" role="alert" class="hidden"></div>
            </div>
        </form>

        <div id="install-complete" class="card hidden">
            <h2 class="ok">Installation Complete!</h2>
            <p class="sub" style="margin-bottom:12px;">
                Database migrated, owner account created, and installer locked. Complete these two steps in cPanel if not already set:
            </p>
            <label>Paste into frontend/.env.local (in cPanel Node.js App):</label>
            <pre id="out-frontend-env"></pre>
            <label style="margin-top:12px;">Add these cPanel Cron Jobs (every minute):</label>
            <pre id="out-cron"></pre>
            <div id="out-warnings" class="hidden"></div>
            <div class="row">
                <a id="link-login" href="#" class="btn" style="display:inline-flex;align-items:center;text-decoration:none;">Sign In to Dashboard</a>
                <a id="link-site" href="#" class="btn btn-secondary" style="display:inline-flex;align-items:center;text-decoration:none;">Open Public Site</a>
            </div>
        </div>
    @endif
</main>

@if (! $installed)
<script>
(() => {
    const base = window.location.origin;
    const dbFeedback = document.getElementById('db-feedback');
    const installFeedback = document.getElementById('install-feedback');
    const testBtn = document.getElementById('test-db-btn');
    const installBtn = document.getElementById('install-btn');
    const form = document.getElementById('install-form');
    const completeBox = document.getElementById('install-complete');

    function showAlert(el, ok, text) {
        el.className = 'alert ' + (ok ? 'alert-ok' : 'alert-err');
        el.textContent = text;
    }

    function readDb() {
        return {
            host: document.getElementById('db_host').value.trim(),
            port: Number(document.getElementById('db_port').value || 3306),
            database: document.getElementById('db_database').value.trim(),
            username: document.getElementById('db_username').value.trim(),
            password: document.getElementById('db_password').value,
            collation: document.getElementById('db_collation').value.trim() || 'utf8mb4_unicode_ci',
        };
    }

    testBtn.addEventListener('click', async () => {
        testBtn.disabled = true;
        showAlert(dbFeedback, true, 'Testing database connection...');
        try {
            const res = await fetch(base + '/api/v1/install/test-db', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify(readDb()),
            });
            const json = await res.json();
            if (!res.ok) throw new Error(json.message || 'Connection failed');
            showAlert(dbFeedback, true, 'Connected to MySQL/MariaDB (' + json.data.server_version + ')');
        } catch (err) {
            showAlert(dbFeedback, false, err.message);
        } finally {
            testBtn.disabled = false;
        }
    });

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        installBtn.disabled = true;
        showAlert(installFeedback, true, 'Running migrations and provisioning your portfolio...');
        const mailHost = document.getElementById('mail_host').value.trim();
        const frontendUrl = document.getElementById('frontend_url').value.trim().replace(/\/$/, '');
        const payload = {
            name: document.getElementById('owner_name').value.trim(),
            email: document.getElementById('owner_email').value.trim(),
            password: document.getElementById('owner_password').value,
            headline: document.getElementById('headline').value.trim() || null,
            niche: document.getElementById('niche').value,
            theme: document.getElementById('theme').value,
            include_starter_pack: document.getElementById('include_starter_pack').checked,
            publish: document.getElementById('publish_now').checked,
            app_url: document.getElementById('app_url').value.trim().replace(/\/$/, ''),
            frontend_url: frontendUrl,
            revalidate_secret: document.getElementById('revalidate_secret').value.trim() || null,
            db: readDb(),
            mail: mailHost ? {
                host: mailHost,
                port: Number(document.getElementById('mail_port').value || 465),
                username: document.getElementById('mail_username').value.trim() || null,
                password: document.getElementById('mail_password').value || null,
                encryption: 'smtps',
                from_address: document.getElementById('mail_from_address').value.trim() || null,
            } : null,
        };

        try {
            const res = await fetch(base + '/api/v1/install/run', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify(payload),
            });
            const json = await res.json();
            if (!res.ok) throw new Error(json.message || 'Installation failed');

            form.classList.add('hidden');
            completeBox.classList.remove('hidden');
            document.getElementById('out-frontend-env').textContent = json.data.frontend_env;
            document.getElementById('out-cron').textContent = (json.data.cron_commands || []).join('\n');
            document.getElementById('link-login').href = frontendUrl + '/login';
            document.getElementById('link-site').href = frontendUrl;

            if (Array.isArray(json.data.warnings) && json.data.warnings.length > 0) {
                const warnEl = document.getElementById('out-warnings');
                warnEl.className = 'alert alert-err';
                warnEl.textContent = json.data.warnings.join(' ');
            }
        } catch (err) {
            showAlert(installFeedback, false, err.message);
            installBtn.disabled = false;
        }
    });
})();
</script>
@endif
</body>
</html>
