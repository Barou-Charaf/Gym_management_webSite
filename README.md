# Salam Gym

A gym management application with administrator, coach, and client dashboards. Features include memberships, attendance, bookings, trainer profiles and reviews, equipment, announcements, notifications, a product shop, orders, and real-time chat.

## Stack

| Component | Technologies |
| --- | --- |
| Frontend | React 19, Vite 7, React Router, Tailwind CSS, Axios, TanStack Query |
| Server | Java 23, Spring Boot 3.5.4, Spring Security, JWT, Spring Data JPA |
| Database | MySQL 8.4 |
| Messaging | STOMP over SockJS/WebSocket |
| Containers | Docker Compose; Nginx serves the frontend and proxies server requests |

```text
Browser → localhost:5173 → Nginx → React application
                              └→ /backend/* → Spring Boot:9090 → MySQL:3306
                                                       └→ persistent uploads
```

## Quick start with Docker

Install Docker Engine or Docker Desktop with Compose v2 or newer, and OpenSSL to generate keys. From the repository root:

```bash
git switch dev
cp .env.example .env
openssl rand -base64 64 | tr -d '\n'; echo
openssl rand -base64 32
```

Edit `.env`: paste the first generated value into `JWT_SECRET` and the second into `CHAT_ENCRYPTION_KEY`. Run `openssl rand -hex 32` twice and use the results for `MYSQL_PASSWORD` and `MYSQL_ROOT_PASSWORD`. Compose rejects missing or empty required values. Keep the chat key stable so previously stored messages remain readable.

```bash
docker compose config --quiet
docker compose up --build --detach --wait --wait-timeout 240
```

The first build downloads dependencies and can take several minutes. Open [Salam Gym](http://localhost:5173). The API is also available directly at [localhost:9090/gyms](http://localhost:9090/gyms).

Both published ports bind to `127.0.0.1` for local development. MySQL is accessible only inside the Compose network. The server starts after MySQL accepts queries; the frontend starts after the server can read the gyms table.

### First administrator

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in your ignored root `.env` file (use a unique password with at least 12 characters), then run `docker compose up --build -d`. The server creates the initial administrator only when no administrator exists. Sign in at `/login` using those values.

Restarting the server or changing these variables does not overwrite existing accounts or reset their passwords. Keep the MySQL volume to preserve accounts. Additional administrators require an authenticated administrator through `/admins/create`; anonymous creation is disabled. Never commit real credentials.

If Docker reports that the server image built but the container is unhealthy, check `docker compose logs --tail=100 server`. After resetting the database, initial admin setup runs again: `ADMIN_EMAIL` must be valid and `ADMIN_PASSWORD` must contain at least 12 characters. Correct the root `.env`, then run `docker compose up -d` to recreate containers with the updated environment. An environment-only change does not require rebuilding images, and `docker compose restart` alone does not load changed environment values. Do not delete volumes to fix a configuration error.

Previously committed database, JWT, and SMTP credentials must still be rotated; removing them from configuration does not remove them from Git history.

### Configuration

Compose reads the root `.env` file, which is ignored by Git. `.env.example` is the committed template.

| Variable | Purpose / default |
| --- | --- |
| `MYSQL_DATABASE` | Database name; `gym_db` |
| `MYSQL_USER` | Application database user; `gym` |
| `MYSQL_PASSWORD` | Required application database password |
| `MYSQL_ROOT_PASSWORD` | Required MySQL initialization password |
| `JWT_SECRET` | Required signing key; generate with `openssl rand -base64 64` and remove line breaks |
| `CHAT_ENCRYPTION_KEY` | Required Base64-encoded 32-byte chat encryption key |
| `FRONTEND_PORT` | Host frontend port; `5173` |
| `BACKEND_PORT` | Host API port; `9090` |
| `SPRING_MAIL_HOST` | SMTP server; `smtp.gmail.com` |
| `SPRING_MAIL_PORT` | SMTP port; `587` |
| `SPRING_MAIL_USERNAME` / `SPRING_MAIL_PASSWORD` | Optional SMTP credentials; needed for account emails and password recovery |

The backend can start without SMTP credentials, but email-dependent flows require working SMTP authentication and STARTTLS. Compose configures the database connection and upload directory automatically.

The frontend uses `/backend` for API calls, uploaded images, and chat. Nginx removes that prefix before forwarding requests. `VITE_API_BASE_URL` can override the prefix for custom local builds; it is a public build-time setting, not a place for secrets. The default Docker build uses the bundled proxy configuration.

### Common commands and data

```bash
docker compose ps                         # Status and health
docker compose logs --follow server       # Server logs
docker compose up --build --detach --wait # Rebuild after source changes
docker compose stop                      # Stop; retain containers
docker compose down                      # Remove containers; retain data
docker compose exec database sh -c 'mysql -u"$MYSQL_USER" -p "$MYSQL_DATABASE"'
```

The `mysql_data` volume stores the database and `uploads` stores uploaded files. Back up both, together with the chat encryption key. `docker compose down --volumes` **deletes both volumes and their data**. Database initialization variables apply only to a new volume; changing `.env` does not change an existing database user's password.

Hibernate currently creates and updates tables using `ddl-auto=update`. No manual SQL scripts are needed for a fresh installation. Existing files under `gymserver/uploads/` are not copied into the image; import existing data and uploads separately when migrating an installation.

## Development

### Frontend with hot reload

Use Node.js 22 and npm. Start the containerized database and server, then run Vite locally:

```bash
docker compose up --build --detach --wait database server
cd gymFrontEnd/gym-app
npm ci
npm run dev
```

If the containerized frontend is running, stop it with `docker compose stop frontend` to free port 5173. Vite proxies `/backend` to `http://localhost:9090`, including WebSocket traffic. If you change `BACKEND_PORT`, update the Vite proxy target accordingly.

### Server without Docker

Use JDK 23 and a reachable MySQL database. The Maven wrapper downloads Maven 3.9.11; no global Maven installation is required. Create the database and a user with permissions on it, then configure your shell:

```bash
export SPRING_DATASOURCE_URL='jdbc:mysql://localhost:3306/gym_db?useSSL=false&allowPublicKeyRetrieval=true'
export SPRING_DATASOURCE_USERNAME=gym
export SPRING_DATASOURCE_PASSWORD='your-database-password'
export JWT_SECRET='your-generated-signing-key'
export CHAT_ENCRYPTION_KEY='your-generated-chat-key'
cd gymserver
sh ./mvnw spring-boot:run
```

Spring Boot does not automatically load the root `.env` file outside Compose. Export mail settings too if needed. Uploads default to `./uploads/profile-pictures`, relative to the server's working directory; set `FILE_UPLOAD_DIR` to override it.

### Checks

From `gymFrontEnd/gym-app/`:

```bash
npm ci
npm run build
npm run lint
```

From `gymserver/`, with a database and the environment configured:

```bash
sh ./mvnw --batch-mode --no-transfer-progress verify
```

The server's current test suite contains a Spring context startup test and requires MySQL. The frontend has no automated test script. Its existing lint check reports errors, so lint is not yet a required CI check; the build is required.

Images accept JPG, PNG, WebP and GIF, up to **5 MB per file**. Product galleries support **4 images**. File selections are checked before upload; the server enforces the same rules, and Spring/Nginx allow a **21 MB request** (four photos plus form fields). Keep `imageUploads.js`, `ImageUploadPolicy.java`, `application.properties` and `nginx.conf` aligned when changing these limits. Rebuild both application images after changing upload limits.

## GitHub Actions

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every push and pull request, including `dev`:

1. **Frontend build:** installs locked dependencies with `npm ci` and builds the Vite application.
2. **Server tests and package:** provisions MySQL 8.4, installs Java 23, and runs Maven `verify`.
3. **Compose integration:** validates configuration, builds both images, waits for healthy services, and checks the homepage, a React Router route, the database-backed API, upload storage and serving, and SockJS discovery through Nginx.

CI generates fresh database passwords, a JWT signing key, and a chat encryption key for each job using OpenSSL. Values are masked in logs and passed to later steps through `GITHUB_ENV`; no fixed credentials or repository secrets are needed. MySQL starts after credential generation. The workflow prints container logs on failure and removes its test containers and volumes afterwards. It validates the app; it does not deploy or publish images.

CI pulls Docker Official Images from their public ECR mirror (`public.ecr.aws/docker/library`) and uses an isolated Docker configuration, avoiding Docker Hub authentication failures. Local builds continue to use Docker Hub by default. Set `IMAGE_REGISTRY` to override the registry for MySQL and both application images' base layers; no Docker Hub or AWS credentials are required for CI. The server job waits until its database user can query the test database before running Maven.

Image builds and service startup have separate CI steps so their failures are easier to locate. The server image downloads Ubuntu package indexes by hash and retries dependency installation up to three times with fresh indexes to handle temporary mirror synchronization failures. Persistent failures still stop the build.

## Repository layout

```text
.github/workflows/ci.yml       GitHub Actions checks
.env.example                  Local configuration template
docker-compose.yml            Database, server, frontend, and volumes
gymFrontEnd/gym-app/           React application, Dockerfile, Nginx configuration
gymserver/                    Spring Boot application, Maven wrapper, Dockerfile
```

`docs/` and `.work-notes/` are ignored for local documentation and work tracking. Runtime secrets, generated builds, dependency directories, and new uploads are also ignored. The README, Docker configuration, CI workflow, and application changes are intended to be committed.

## Troubleshooting

- **Missing environment variable:** fill in `.env` and rerun `docker compose config --quiet`.
- **Database or server unhealthy:** inspect `docker compose logs database server`; confirm credentials match the existing volume.
- **Port already in use:** change `FRONTEND_PORT` or `BACKEND_PORT` in `.env`, then recreate the services.
- **Email not delivered:** configure valid SMTP credentials; Gmail requires an app password where supported by the account. Member creation reports a warning if the account was saved but its welcome email failed. Check `docker compose logs --tail=100 server`, correct the mail settings, and recreate the server with `docker compose up -d`. Existing missed emails are not automatically retried; the member can use **Forgot password** at `/resetpass` to recover access after mail is working. A successful SMTP submission does not guarantee inbox placement; check spam too.
- **Old chats cannot be decrypted:** restore the original `CHAT_ENCRYPTION_KEY` used to store them.
- **Frontend change missing:** rebuild with `docker compose up --build --detach --wait`, or use Vite's development server.

### Sample catalog

Set `APP_DEMO_CATALOG=true` in your local `.env`, then rebuild the server to add three demo trainers, three equipment records, and three products. Seeding is opt-in and skips existing demo names/emails on subsequent starts. Existing records are not replaced. Disable the flag after seeding; this does not delete records. Demo trainers are fictional and have randomly generated, undisclosed passwords. Products have zero stock to prevent sample purchases. Remove demo records through the admin interface before using real inventory.

Sample catalog photography is served from Unsplash (https://unsplash.com/license). Images illustrate sample entries, not the actual gym or staff, and require an internet connection.
