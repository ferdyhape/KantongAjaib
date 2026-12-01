#!/usr/bin/env bash
# Menjalankan backend (Laravel) dan frontend (Vite) sekaligus dengan port bebas yang dipilih otomatis.
# Pakai: ./dev.sh   (Ctrl+C untuk menghentikan keduanya)
set -u
root="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Node pasti ada (dibutuhkan frontend); minta OS memberi port kosong.
free_port() {
  node -e "const s=require('net').createServer();s.listen(0,'127.0.0.1',()=>{console.log(s.address().port);s.close()})"
}

api_port="$(free_port)"
web_port="$(free_port)"

# Env proses menimpa .env: Sanctum perlu tahu host SPA agar cookie sesi aktif.
export SANCTUM_STATEFUL_DOMAINS="localhost:${web_port},127.0.0.1:${web_port}"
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
(cd "$root/frontend" && exec npm run dev -- --port "$web_port" --strictPort --host localhost) &
pids+=($!)

echo
echo "Buka aplikasi : http://localhost:${web_port}"
echo "API (backend) : http://127.0.0.1:${api_port}"
echo "Ctrl+C untuk berhenti."

wait
