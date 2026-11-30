# Deploy and Host Ghostfolio with Railway

Ghostfolio is an open-source wealth management dashboard: track stocks, ETFs, bonds and cryptocurrencies across brokers and accounts, see performance, allocation and dividends, and keep your financial data private. This community template runs Ghostfolio 3.101 with Postgres and Redis, creates the admin before the app opens and closes public sign-up.

## About Hosting Ghostfolio

Ghostfolio is a NestJS API with an Angular web app. Postgres stores users, accounts, activities and market data; Redis backs the job queues that gather prices and exchange rates on a schedule. Upstream, the first visitor who clicks "Get Started" becomes the admin and anyone can sign up. This template instead creates the admin user from a generated security token before the API starts listening, and sets sign-up to off, so a fresh deploy cannot be claimed by a stranger. Market data comes from Yahoo Finance by default; optional API keys (CoinGecko and others) improve coverage.

## Common Use Cases

- One dashboard for brokerage, retirement and crypto accounts
- Performance, dividend and allocation analysis (by asset class, region, sector)
- FIRE planning and "X-ray" checks of portfolio risks
- A private alternative to Sharesight, Delta or spreadsheet tracking for a household

## Dependencies for Ghostfolio Hosting

- Postgres 18 (Railway's `postgres-ssl` image)
- Redis 8.2

### Deployment Dependencies

- Ghostfolio: https://ghostfol.io
- Source code and self-hosting guide: https://github.com/ghostfolio/ghostfolio
- Environment variables: https://github.com/ghostfolio/ghostfolio#supported-environment-variables

### Implementation Details

| Service | What it does |
|---|---|
| Ghostfolio | API + web app on port 3333, health `/api/v1/health` |
| Postgres | Users, accounts, activities, market data |
| Redis | Job queues and cache |

**First login:** open the public URL, click **Sign in**, choose **Security Token** and paste the value of the Ghostfolio service variable `GHOSTFOLIO_ADMIN_TOKEN`. You are the admin (Admin Control is in the menu).

**Other users:** enable sign-up in Admin Control > Settings, let people sign up (each gets their own token), then disable it again. Or set `GHOSTFOLIO_USER_SIGNUP=true` before the first deploy.

**Token reset:** put a new token (16+ characters) in `GHOSTFOLIO_ADMIN_TOKEN`, raise `GHOSTFOLIO_ADMIN_TOKEN_VERSION` by 1 and redeploy. An invalid value never fails the deploy; it is ignored with a warning in the logs.

**Memory:** `NODE_OPTIONS` caps the Node heap at 768 MB so the app fits Railway's Trial plan; raise it on larger plans for big portfolios.

**Upgrades:** the version is pinned in `services/ghostfolio/Dockerfile` (tag and digest). Change both and redeploy; migrations run at start. Back up Postgres first.

### Why Deploy Ghostfolio on Railway?

Railway runs the app, database and queue store in one private project with HTTPS and generated secrets. You keep full control of your financial data without maintaining a server, and the daily price gathering runs in the background without extra setup.
