#!/usr/bin/env bash
# Menjalankan backend (Laravel) dan frontend (Vite) sekaligus dengan port bebas yang dipilih otomatis.
# Pakai: ./dev.sh          (hanya bisa dibuka dari komputer ini)
#        ./dev.sh --lan    (juga bisa dibuka dari perangkat lain di jaringan yang sama)
# Ctrl+C untuk menghentikan keduanya.
set -u
root="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Node pasti ada (dibutuhkan frontend); minta OS memberi port kosong.
free_port() {
  node -e "const s=require('net').createServer();s.listen(0,'127.0.0.1',()=>{console.log(s.address().port);s.close()})"
}

lan=0
for arg in "$@"; do
  case "$arg" in
    --lan) lan=1 ;;
    *) echo "Opsi tidak dikenal: $arg (yang tersedia: --lan)" >&2; exit 1 ;;
  esac
done

# Alamat IPv4 LAN komputer ini (bukan loopback), satu per baris.
lan_ips() {
  node -e "for(const l of Object.values(require('os').networkInterfaces()))for(const i of l||[])if(i.family==='IPv4'&&!i.internal)console.log(i.address)"
}

api_port="$(free_port)"
web_port="$(free_port)"

# Env proses menimpa .env: Sanctum perlu tahu host SPA agar cookie sesi aktif.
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
echo "Buka aplikasi : http://localhost:${web_port}"
if [ "$lan" = 1 ]; then
  for ip in $(lan_ips | tr -d '\r'); do echo "Dari LAN      : http://${ip}:${web_port}"; done
  echo "(Jika tidak bisa dibuka, izinkan Node.js di firewall untuk jaringan privat.)"
fi
echo "API (backend) : http://127.0.0.1:${api_port}"
echo "Ctrl+C untuk berhenti."

wait
