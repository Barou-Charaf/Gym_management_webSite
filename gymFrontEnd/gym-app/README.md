# Salam Gym frontend

React 19 and Vite 7 application for Salam Gym. See the [project README](../../README.md) for Docker setup, configuration, API routing, and CI.

With the Spring Boot server running on port 9090:

```bash
npm ci
npm run dev
```

Vite proxies `/backend` to the server. For a production build, use `npm run build`; the Docker image serves it with Nginx and the same proxy prefix. `npm run lint` runs the existing ESLint checks, which currently report outstanding errors.
