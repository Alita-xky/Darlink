#!/bin/bash
# Publish the current quick-tunnel address to https://alitaxky.icu/darlink/backend.json
# so the fixed entry page always forwards visitors to the live server.
# Installed as /usr/local/bin/darlink-publish-url, run by darlink-publish-url.timer (root).
set -euo pipefail
KEY=/etc/darlink/pages_deploy_key          # deploy key with write access to Alita-xky.github.io
STATE=/var/lib/darlink-publish
REPO=git@github.com:Alita-xky/Alita-xky.github.io.git
mkdir -p "$STATE"

host=""
for port in 20241 20242 20243 20244 20245; do
  host=$(curl -s -m 3 "http://127.0.0.1:$port/quicktunnel" \
    | python3 -c 'import sys, json; print(json.load(sys.stdin).get("hostname", ""))' 2>/dev/null || true)
  [ -n "$host" ] && break
done
[ -n "$host" ] || { echo "tunnel address not available yet"; exit 0; }
url="https://$host"
[ "$(cat "$STATE/published" 2>/dev/null)" = "$url" ] && exit 0

[ -f "$KEY" ] || { echo "missing deploy key $KEY"; exit 1; }
export GIT_SSH_COMMAND="ssh -i $KEY -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new -o ConnectTimeout=20"
work="$STATE/site"
if [ ! -d "$work/.git" ]; then
  rm -rf "$work"
  timeout 300 git clone -q --depth 1 --filter=blob:none --sparse "$REPO" "$work"
  git -C "$work" sparse-checkout set darlink
fi
cd "$work"
timeout 300 git fetch -q --depth 1 origin main
git reset -q --hard origin/main
mkdir -p darlink
printf '{\n  "url": "%s",\n  "updated": "%s"\n}\n' "$url" "$(date -u +%Y-%m-%dT%H:%M:%SZ)" > darlink/backend.json
git add darlink/backend.json
if ! git diff --cached --quiet; then
  git -c user.name="$(git log -1 --format=%an)" -c user.email="$(git log -1 --format=%ae)" \
    commit -q -m "darlink: server is now at $host"
  timeout 300 git push -q origin HEAD:main
fi
echo "$url" > "$STATE/published"
echo "published $url"
