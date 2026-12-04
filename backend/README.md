# Kantong Ajaib API (backend)

Laravel 13 / PHP 8.3+ JSON API for [Kantong Ajaib](../README.md). It owns every business rule: the append-only pocket ledger, monthly allotment tokens, shortfall and loans, fixed bills, period close, reports, notifications, accounts and permissions. Authentication uses Laravel Sanctum.

## Layout

```
app/Http/Controllers/   thin controllers, one per resource
app/Http/Middleware/    SetLocale, EnsurePermission (permission:<name>)
app/Services/           business rules: Ledger, Bills, Periods, Notifications, Accounts
app/Support/Errors/     uniform API error contract (stable error codes)
app/Console/Commands/   account:create, account:reset-password, access:grant, access:revoke, notifications:run
config/                 locales.php (languages), permissions.php (roles and permissions)
database/               migrations (never edited once applied), seeders
lang/{en,id}/           server-side texts (errors, log, notifications, mail, ...)
routes/api.php          all API routes
tests/{Feature,Unit}    Pest tests (ledger invariants, error/enum contracts, locale parity, isolation sweep)
```

## Run locally

```bash
composer install
cp .env.example .env          # set DB_*; DB_CONNECTION=sqlite works for a quick start
php artisan key:generate
php artisan migrate
php artisan db:seed --class=DemoSeeder   # optional, fictional demo data (demo@kantongajaib.test / password)
php artisan serve --port=8000
```

Scheduled work (`notifications:run`, hourly) runs through `php artisan schedule:run`, normally from cron every minute.

## Test and lint

```bash
vendor/bin/pint --test   # code style (drop --test to fix)
php artisan test         # Pest; SQLite in memory by default
```

To run the suite against MySQL, export `DB_CONNECTION=mysql` and the `DB_*` variables first; the append-only database triggers and migrations are written for both engines.

See the [root README](../README.md) and [docs/](../docs/INDEX.md) for the architecture and rules.
