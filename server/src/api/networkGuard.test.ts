// Run: npm test
import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { isLoopbackOrTailscale } from "./networkGuard";

describe("isLoopbackOrTailscale", () => {
  test("the Mac itself (loopback) is allowed", () => {
    assert.equal(isLoopbackOrTailscale("127.0.0.1"), true);
    assert.equal(isLoopbackOrTailscale("::1"), true);
    assert.equal(isLoopbackOrTailscale("::ffff:127.0.0.1"), true);
  });

  test("Tailscale addresses (100.64.0.0/10 and fd7a:115c:a1e0::/48) are allowed", () => {
    assert.equal(isLoopbackOrTailscale("100.64.0.1"), true);
    assert.equal(isLoopbackOrTailscale("100.101.102.103"), true);
    assert.equal(isLoopbackOrTailscale("100.127.255.254"), true);
    assert.equal(isLoopbackOrTailscale("::ffff:100.101.102.103"), true);
    assert.equal(isLoopbackOrTailscale("fd7a:115c:a1e0::1234"), true);
  });

  test("home / café Wi-Fi addresses are refused", () => {
    assert.equal(isLoopbackOrTailscale("192.168.1.23"), false);
    assert.equal(isLoopbackOrTailscale("10.0.0.5"), false);
    assert.equal(isLoopbackOrTailscale("::ffff:192.168.1.23"), false);
    assert.equal(isLoopbackOrTailscale("fe80::1"), false);
  });

  test("100.x addresses just outside Tailscale's range are refused", () => {
    assert.equal(isLoopbackOrTailscale("100.63.255.255"), false);
    assert.equal(isLoopbackOrTailscale("100.128.0.1"), false);
  });

  test("a missing address is refused", () => {
    assert.equal(isLoopbackOrTailscale(undefined), false);
    assert.equal(isLoopbackOrTailscale(""), false);
  });
});
