# Slotwise: room booking

Book a room by the half hour. Two people can never hold the same room at the same time.

## Features

- Week calendar per room with your bookings and taken times, in the room's timezone
- Pick a time by clicking the calendar or by setting date, start, and length in the form
- Bookings from 30 minutes to 4 hours, up to 60 days ahead, inside the room's opening hours
- My bookings with upcoming, past, and cancelled tabs; cancel before a booking starts
- Admins manage rooms, see everyone's bookings, and cancel any of them
- Registration, sign in, and sign out with a server side session

## Tech stack

| Layer | Choice |
|---|---|
| Web | Next.js, React, TypeScript, Mantine |
| API | CodeIgniter 4, PHP 8.4 |
| Database | MySQL 8.4 |
| Auth | Server side session in the database, HttpOnly cookie, CSRF token on every write |
| Tests | PHPUnit against a real HTTP server, Vitest with Testing Library, Storybook |

## Layout

```
be/app/Features    Auth, Resources, Availability, Bookings
be/app/Shared      Config, Http, Time
fe/src/app         routes: calendar, my bookings, rooms, sign in, register
fe/src/features    auth, calendar, bookings, resources, shell
fe/src/components  shared pieces
fe/src/lib         API client, theme, date setup
```

## How double booking is prevented

Every booking is stored as half hour slots with a unique key on room and slot start. The booking transaction also locks the room row before it checks for overlaps. Either guard alone stops two overlapping requests, and the tests send concurrent requests to prove it.

## Rules

- Times are multiples of 30 minutes, in the future, and no longer than 4 hours.
- A booking sits inside one local day and inside the room's opening hours.
- Only a booking that has not started can be cancelled, by its owner or an admin.
- A room with bookings cannot be deleted. Turn off "Open for booking" instead.
- Everyone sees other people's bookings as "Taken", without a name. Admins see who booked.

| Action | Guest | User | Admin |
|---|---|---|---|
| Register and sign in | yes | | |
| See rooms and availability | no | yes | yes |
| Book, list, and cancel your own | no | yes | yes |
| See all bookings, cancel anyone's | no | no | yes |
| Manage rooms | no | no | yes |

New accounts are users. Promote one with `php spark booking:admin <email>` inside the backend container.

## Run everything locally

You need Docker.

```
cp .env.example .env
docker compose up -d --build
```

Replace `MYSQL_PASSWORD` and `MYSQL_ROOT_PASSWORD` in `.env` for anything but a local try.

| What | Address |
|---|---|
| Site | http://localhost:4600 |
| API | http://localhost:3600/api |

With `RUN_SEED=true` there are demo rooms and two accounts for local use only, both with the password set in `SEED_PASSWORD`:

| Account | Role |
|---|---|
| `demo-ana@example.test` | user |
| `demo-admin@example.test` | admin |

## Use your own MySQL

```
cp .env.external.example .env.external
docker compose -f docker-compose.external.yml --env-file .env.external up -d --build
```

`.env.external` is ignored by git.

### Database

1. Create an empty database and a user that owns it, and put them in `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, and `DB_PASSWORD`.
2. Back up the server, then start once with `RUN_MIGRATIONS=true`.
3. Leave `RUN_SEED=false`. Demo data needs `RUN_SEED=true` and an explicit `SEED_PASSWORD`; without one the backend refuses to start.

Both switches default to `false`, and an empty database stays empty until you turn them on. The API answers with an error until the tables exist.

### Reverse proxy

Serve the site over HTTPS and set `APP_URL` to the public address. Keep `COOKIE_SECURE=true`; set it to `false` only to try the stack over plain http.

The web container drops any `X-Forwarded-For` header sent by a client, so rate limits cannot be dodged by forging it, and it hides the internal address of the API. Behind your own reverse proxy that sets this header from the real client address, set `TRUST_PROXY_HEADERS=true`. Do that only if the proxy overwrites the header and the web container is not reachable any other way.

## Development

Run the database and the API in Docker, since the API needs PHP 8.4 with `intl` and `mysqli`.

```
docker compose up -d db backend
```

```
cd fe
npm install
npm run dev
```

The site runs on http://localhost:3000 and sends `/api` to `BACKEND_URL` (default http://localhost:3600). `BACKEND_URL` is read when the server starts, so it can change without a rebuild.

## Tests

The API tests need a disposable MySQL and PHP 8.4:

```
docker network create p08-net
docker run -d --rm --name p08-test-db --network p08-net -e MYSQL_ROOT_PASSWORD=root -e MYSQL_USER=booking -e MYSQL_PASSWORD=booking -e MYSQL_DATABASE=booking_test mysql:8.4
cd be
composer install
DB_HOST=p08-test-db DB_NAME=booking_test DB_USER=booking DB_PASSWORD=booking composer test
composer lint
composer analyse
```

Run the same commands in a `php:8.4-cli` container on the network if PHP 8.4 is not installed.

```
cd fe
npm test
npm run typecheck
npm run lint
npm run build
npm run build-storybook
```

## Known limitations

- One timezone for the whole app, set with `APP_TIMEZONE`.
- No email, no password reset, and no recurring bookings.
- Rate limits are kept per API container, so run one API container.
- A booking cannot be moved; cancel it and book again.
