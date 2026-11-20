# Server deployment (as running on the cloud VM)

Copies of the live config, kept here so the setup can be rebuilt.

| File | Installed at | What it does |
|---|---|---|
| `darlink-backend.service` | `/etc/systemd/system/` | FastAPI backend on 127.0.0.1:8000 |
| `darlink-model.service` | `/etc/systemd/system/` | model_service on 127.0.0.1:8001 |
| `darlink-tunnel.service` | `/etc/systemd/system/` | Cloudflare quick tunnel -> nginx :8080 (public URL) |
| `nginx-darlink.conf` | `/etc/nginx/sites-enabled/darlink` | static frontend + proxy to the backend on 127.0.0.1:8080 |

Code lives in `/home/xuhaiyu/Darlink`, user data in `/home/xuhaiyu/Darlink/data/` (not in git).

## The public link stopped working

The quick tunnel gets a random `*.trycloudflare.com` address, and Cloudflare can drop it
(logs then show `Unauthorized: Tunnel not found`). Restart it and read the new address:

```bash
sudo systemctl restart darlink-tunnel
sudo journalctl -u darlink-tunnel --since "-2min" | grep -o 'https://[a-z0-9-]*\.trycloudflare\.com'
```

Then update the link in the top-level README. A fixed address needs a named Cloudflare tunnel
with your own domain.
