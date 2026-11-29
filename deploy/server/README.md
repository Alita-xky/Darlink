# Server deployment (as running on the cloud VM)

Copies of the live config, kept here so the setup can be rebuilt.

| File | Installed at | What it does |
|---|---|---|
| `darlink-backend.service` | `/etc/systemd/system/` | FastAPI backend on 127.0.0.1:8000 |
| `darlink-model.service` | `/etc/systemd/system/` | model_service on 127.0.0.1:8001 |
| `darlink-tunnel.service` | `/etc/systemd/system/` | Cloudflare quick tunnel -> nginx :8080 (public URL) |
| `darlink-publish-url.service` / `.timer` | `/etc/systemd/system/` | keep alitaxky.icu/darlink pointing at the tunnel |
| `publish-tunnel-url.sh` | `/usr/local/bin/darlink-publish-url` | the publisher itself |
| `nginx-darlink.conf` | `/etc/nginx/sites-enabled/darlink` | static frontend + proxy to the backend on 127.0.0.1:8080 |

Code lives in `/home/xuhaiyu/Darlink`, user data in `/home/xuhaiyu/Darlink/data/` (not in git).

## Public address

Share **https://alitaxky.icu/darlink/** (a small page in the `Alita-xky.github.io` repo). It reads
`darlink/backend.json` and forwards visitors to the server's current quick-tunnel address.

The quick tunnel gets a random `*.trycloudflare.com` address that changes whenever cloudflared
restarts. `darlink-publish-url.timer` (every 2 min, root) runs `publish-tunnel-url.sh`
(installed as `/usr/local/bin/darlink-publish-url`): it asks cloudflared for the current address
(`http://127.0.0.1:20241/quicktunnel`) and, when it changed, commits a new `backend.json` with the
deploy key `/etc/darlink/pages_deploy_key` (must be added to Alita-xky.github.io → Settings →
Deploy keys, with write access).

If the logs show `Unauthorized: Tunnel not found`, restart the tunnel; the timer publishes the new
address within a few minutes:

```bash
sudo systemctl restart darlink-tunnel
sudo journalctl -u darlink-publish-url --since "-10min"
```

## Sign-in modes

- Production `.env` must have `DARLINK_TEST_MODE=0`: sign-up and password reset then need the
  code that is emailed (SMTP settings in `.env`).
- The web client uses real email codes by default. `app.html?auth=test` switches the client to the
  team test flow, which only works against a backend with `DARLINK_TEST_MODE=1` (local/staging only).

## Privacy maintenance

`scripts/scrub_private_from_twins.py <db>` removes emails and height/weight that older versions
copied into the public twin persona text (dry run without `--apply`).

## Zhihu hot list (community page)

`GET /api/community/zhihu-hot` (backend/routes/zhihu.py) serves the hot list, cached for
`ZHIHU_HOT_CACHE_SECONDS` (600). Official source: developer.zhihu.com "知乎热榜 API" with
`ZHIHU_ACCESS_SECRET` in `.env` (daily free quota, then 10 元 / 1000 calls; the cache keeps it to
about 144 calls a day). Until the secret is set, `ZHIHU_HOT_PUBLIC_FALLBACK=1` reads the public
hot-list feed used by the zhihu.com website, which is not part of the open platform; set it to 0
once the secret works. After editing `.env`: `sudo systemctl restart darlink-backend`.
