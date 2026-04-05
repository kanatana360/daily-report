// @vitest-environment node
import { describe, it, expect, beforeEach } from "vitest";

// Import module fresh for each test to reset module state
describe("token-blacklist", () => {
  // Since the blacklist is module-level state, we use separate imports per test via dynamic import
  it("初期状態ではブラックリストに入っていない", async () => {
    const { isBlacklisted } = await import("@/src/lib/token-blacklist");
    expect(isBlacklisted("some-token")).toBe(false);
  });

  it("addToBlacklist で登録したトークンは isBlacklisted が true を返す", async () => {
    const { addToBlacklist, isBlacklisted } = await import("@/src/lib/token-blacklist");
    const token = "blacklist-test-token-" + Date.now();
    expect(isBlacklisted(token)).toBe(false);
    addToBlacklist(token);
    expect(isBlacklisted(token)).toBe(true);
  });

  it("登録していない別のトークンは影響を受けない", async () => {
    const { addToBlacklist, isBlacklisted } = await import("@/src/lib/token-blacklist");
    const tokenA = "token-a-" + Date.now();
    const tokenB = "token-b-" + Date.now();
    addToBlacklist(tokenA);
    expect(isBlacklisted(tokenB)).toBe(false);
  });
});
