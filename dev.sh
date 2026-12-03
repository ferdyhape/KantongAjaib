#!/usr/bin/env bash
# Runs the backend (Laravel) and the frontend (Vite) together, on free ports picked automatically.
# Usage: ./dev.sh          (reachable only from this computer)
#        ./dev.sh --lan    (also reachable from other devices on the same network)
# Ctrl+C stops both.
set -u
root="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Node is always present (the frontend needs it); ask the OS for a free port.
free_port() {
  node -e "const s=require('net').createServer();s.listen(0,'127.0.0.1',()=>{console.log(s.address().port);s.close()})"
}

lan=0
for arg in "$@"; do
  case "$arg" in
    --lan) lan=1 ;;
    *) echo "Unknown option: $arg (available: --lan)" >&2; exit 1 ;;
  esac
done

# IPv4 LAN addresses of this computer (not loopback), one per line.
lan_ips() {
  node -e "for(const l of Object.values(require('os').networkInterfaces()))for(const i of l||[])if(i.family==='IPv4'&&!i.internal)console.log(i.address)"
}

api_port="$(free_port)"
web_port="$(free_port)"

# Process env overrides .env: Sanctum needs to know the SPA host so the session cookie works.
stateful="localhost:${web_port},127.0.0.1:${web_port}"
web_host="localhost"
if [ "$lan" = 1 ]; then
  web_host="0.0.0.0"
  for ip in $(lan_ips | tr -d '\r'); do stateful="${stateful},${ip}:${web_port}"; done
fi
export SANCTUM_STATEFUL_DOMAINS="$stateful"
export BACKEND_URL="http://127.0.0.1:${api_port}"

pids=()
cleanup() {
  trap - INT TERM EXIT
  for pid in "${pids[@]}"; do
    taskkill //T //F //PID "$pid" >/dev/null 2>&1 || kill "$pid" 2>/dev/null
  done
  exit 0
}
trap cleanup INT TERM EXIT

(cd "$root/backend" && exec php artisan serve --host=127.0.0.1 --port="$api_port") &
pids+=($!)
(cd "$root/frontend" && exec npm run dev -- --port "$web_port" --strictPort --bypass-lock --host "$web_host") &
pids+=($!)

echo
echo "Open the app : http://localhost:${web_port}"
if [ "$lan" = 1 ]; then
  for ip in $(lan_ips | tr -d '\r'); do echo "From LAN      : http://${ip}:${web_port}"; done
  echo "(If it does not open, allow Node.js through the firewall for private networks.)"
fi
echo "API (backend) : http://127.0.0.1:${api_port}"
echo "Ctrl+C to stop."

wait
