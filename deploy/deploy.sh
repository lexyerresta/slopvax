#!/usr/bin/env sh
# Deploy site/ to the server. Usage: sh deploy/deploy.sh [ssh-host]
set -e
HOST="${1:-oracle}"
DIR=/srv/apps/slopvax
cd "$(dirname "$0")/.."
ssh "$HOST" "mkdir -p $DIR/public"
scp -q deploy/docker-compose.yml deploy/nginx.conf "$HOST:$DIR/"
tar -C site -cf - . | ssh "$HOST" "rm -rf $DIR/public/* && tar -C $DIR/public -xf -"
ssh "$HOST" "cd $DIR && docker compose up -d && sleep 1 && curl -fsS -o /dev/null -w 'local %{http_code}\n' http://127.0.0.1:4380/"
