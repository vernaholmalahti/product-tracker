import type { RequestHandler } from "express";

// Personal setup (Phase 7): the Mac is the server and the phone reaches it over Tailscale.
// The API listens on every network the Mac is on, so without this guard someone on the same
// Wi-Fi could reach it too. With TAILSCALE_ONLY=true, only these are let through:
//   - loopback (127.0.0.1 / ::1): requests from the Mac itself
//   - Tailscale (100.64.0.0/10, fd7a:115c:a1e0::/48): your own devices, encrypted by WireGuard

// Node writes IPv4 addresses on an IPv6 socket as "::ffff:100.101.102.103".
function stripIpv4Prefix(address: string): string {
  return address.startsWith("::ffff:") ? address.slice("::ffff:".length) : address;
}

function isLoopback(address: string): boolean {
  return address === "::1" || address.startsWith("127.");
}

// 100.64.0.0/10 = first number 100, second number 64–127 (the range Tailscale uses).
function isTailscaleIpv4(address: string): boolean {
  const parts = address.split(".").map(Number);
  const [first, second = -1] = parts;
  return parts.length === 4 && first === 100 && second >= 64 && second <= 127;
}

function isTailscaleIpv6(address: string): boolean {
  return address.toLowerCase().startsWith("fd7a:115c:a1e0:");
}

export function isLoopbackOrTailscale(rawAddress: string | undefined): boolean {
  if (!rawAddress) return false;
  const address = stripIpv4Prefix(rawAddress);
  return isLoopback(address) || isTailscaleIpv4(address) || isTailscaleIpv6(address);
}

// We check the Mac's OWN address the request came in on (localAddress), not the sender's:
// a request that arrived on the Tailscale address went through the Tailscale tunnel.
export const onlyLoopbackOrTailscale: RequestHandler = (req, res, next) => {
  if (isLoopbackOrTailscale(req.socket.localAddress)) {
    next();
    return;
  }
  res.status(403).json({ error: "This server only accepts connections over Tailscale." });
};
