# Nero SDK Replit Starter

This starter lets a new contributor import Nero SDK into Replit, install the
dependencies, start Redis, and run the Express API without extra local setup.

## Quick start

1. Import this repository into a new Replit Node.js workspace.
2. Open the Shell and install dependencies:

   ```bash
   npm run replit:install
   ```

3. Copy the starter environment file:

   ```bash
   cp examples/replit-starter/.env.replit.example .env
   ```

4. Add real secrets through Replit Secrets, or edit `.env` for local testing.
   Keep `API_KEY` set because API routes require the `x-api-key` header.
5. Press Run, or start the app from Shell:

   ```bash
   npm run replit:start
   ```

The starter launches a local Redis server first, then starts Nero SDK on
`PORT` from `.env` or port `5000`.

## Smoke test

After the Run panel shows `Listening: http://localhost:5000`, call the health
endpoint with your configured API key:

```bash
curl -i "$REPLIT_DEV_DOMAIN/health" \
  -H "x-api-key: $API_KEY"
```

Only run `/bot/start` after adding the integration secrets required by the
features you enable in the request body. A minimal request template is included
at `examples/replit-starter/start-request.example.json`.

## Demo recording checklist

Use this sequence for a short Replit demo:

1. Show the imported workspace with `.replit`, `replit.nix`, and this starter.
2. Run `npm run replit:install`.
3. Copy `.env.replit.example` to `.env` and set `API_KEY`.
4. Press Run and wait for the `Listening` log.
5. Send the health-check curl command with the same API key.
