# ML2_FrontEnd

## Backend URL

The frontend reads its API base URL from `VITE_API_BASE_URL`. For local development,
copy `.env.example` to `.env.local` and set the URL of the backend, including `/api`.
If it is not set, the app uses `http://localhost:8080/api`.

## Frontend CI/CD

The GitHub Actions workflow runs the unit tests, mocked UI E2E tests, and a
browser-based integration test against the deployed backend before building and
deploying the frontend. Configure these GitHub repository settings:

- Variable `VITE_API_BASE_URL`: the deployed backend URL ending in `/api`.
- Secret `RENDER_DEPLOY_HOOK_URL`: the Render deploy hook URL for the frontend.

Disable Auto-Deploy for the frontend Render service so that only the workflow
deploys it. Also configure `VITE_API_BASE_URL` in the Render frontend service's
environment, since Vite embeds it during the production build.