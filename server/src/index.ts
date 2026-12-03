// Entry point for the Ripe API server: builds the app and starts listening.
import { createApp } from "./api/app";
import { config } from "./config";

// Port comes from server/.env (PORT), default 4000.
// 3000 is often taken by other dev servers; Expo uses 8081.
const port = config.port;

createApp({ tailscaleOnly: config.tailscaleOnly }).listen(port, () => {
  console.log(`Ripe API listening on http://localhost:${port}`);
  if (config.tailscaleOnly) {
    console.log("TAILSCALE_ONLY: requests are accepted only from this Mac and over Tailscale.");
  }
});
