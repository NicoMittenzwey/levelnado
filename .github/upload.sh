#!/usr/bin/env bash
# Uploads the site to the web hosting by SFTP. Only what has changed since the last upload is transferred.
# The server remembers the last uploaded commit in www/.uploaded-commit. It is written last, so an interrupted upload is simply repeated.
# Needs: FTP_SERVER, FTP_NAME, FTP_PASSWORT (environment), the full git history and .github/known_hosts (host keys of the server, name "web-hosting").
set -euo pipefail
cd "$(dirname "$0")/.."
SERVER=${FTP_SERVER#*://}; SERVER=${SERVER%%/*}; SERVER=${SERVER%%:*}
WORK=$(mktemp -d); trap 'rm -rf "$WORK"' EXIT

# Without a known host key we would send the password to whoever answers. So the first run only shows the keys.
if [ ! -s .github/known_hosts ]; then
  echo "::error::.github/known_hosts is missing. Compare these keys, then save them there with web-hosting as the first word:"
  ssh-keyscan -p "${SFTP_PORT:-22}" -T 15 "$SERVER" 2>/dev/null | cut -d' ' -f2-
  exit 1
fi

# ssh asks this small program for the password, so it never appears in a command line
printf '#!/bin/sh\nprintf "%%s\\n" "$FTP_PASSWORT"\n' > "$WORK/ask"; chmod 700 "$WORK/ask"
export SSH_ASKPASS="$WORK/ask" SSH_ASKPASS_REQUIRE=force
remote() {
  # BatchMode has to come before -b, which would otherwise switch password logins off
  sftp -o LogLevel=ERROR -o BatchMode=no -b "$1" -o HostKeyAlias=web-hosting -o UserKnownHostsFile=.github/known_hosts -o GlobalKnownHostsFile=/dev/null \
    -o StrictHostKeyChecking=yes -o PubkeyAuthentication=no -o NumberOfPasswordPrompts=1 -o ConnectTimeout=20 -o ServerAliveInterval=15 \
    -P "${SFTP_PORT:-22}" "$FTP_NAME@$SERVER"
}

public() { grep -vE '^(\.git|submissions/|(.*/)?README\.md$|_headers$|wrangler\.jsonc$|\.assetsignore$|\.nojekyll$|CNAME$)' || true; }

# "cd" fails if the folder www is missing, the get may fail on the very first upload
printf 'cd www\n-get .uploaded-commit "%s/last"\n' "$WORK" > "$WORK/check"
remote "$WORK/check" > /dev/null
LAST=$(tr -cd '0-9a-f' < "$WORK/last" 2>/dev/null || true)
if [ -n "$LAST" ] && git cat-file -e "$LAST^{commit}" 2>/dev/null; then
  git diff --no-renames --name-only --diff-filter=d "$LAST" HEAD | public > "$WORK/put"
  git diff --no-renames --name-only --diff-filter=D "$LAST" HEAD | public > "$WORK/remove"
else
  echo "No earlier upload found, everything is transferred."
  git ls-files | public > "$WORK/put"; : > "$WORK/remove"
fi

{
  # every folder, parents first; "-" because most of them exist already
  while IFS= read -r f; do d=$(dirname "$f"); while [ "$d" != . ]; do echo "$d"; d=$(dirname "$d"); done; done < "$WORK/put" | sort -u | sed 's|.*|-mkdir "www/&"|'
  # the start page last, so that it never asks for files that are not there yet
  # Rename replaces it in one step. Writing directly fails at OVH, where the placeholder page cannot be opened for writing
  { grep -vx 'index.html' "$WORK/put" || true; } | sed 's|.*|put "&" "www/&"|'
  if grep -qx 'index.html' "$WORK/put"; then printf 'put index.html www/.index.new\nrename www/.index.new www/index.html\n'; fi
  sed 's|.*|-rm "www/&"|' "$WORK/remove"
  # folders that are empty now, deepest first; "-" because the others refuse to be deleted
  while IFS= read -r f; do d=$(dirname "$f"); while [ "$d" != . ]; do [ -d "$d" ] || echo "$d"; d=$(dirname "$d"); done; done < "$WORK/remove" | sort -ru | sed 's|.*|-rmdir "www/&"|'
  git rev-parse HEAD > "$WORK/now"
  echo "put \"$WORK/now\" www/.uploaded-commit"
} > "$WORK/batch"
echo "Uploading $(wc -l < "$WORK/put") files, deleting $(wc -l < "$WORK/remove")."
remote "$WORK/batch" > "$WORK/out" || { tail -5 "$WORK/out"; exit 1; }
echo "Done."
