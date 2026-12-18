import assert from "node:assert/strict";
import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { summarizeRelayInventory } from "./relay-inventory.mjs";

const script = fileURLToPath(
  new URL("./fetch-project-stats.mjs", import.meta.url)
);
const stats = new URL("../data/project_stats.json", import.meta.url);

function run(...arguments_) {
  return spawnSync(process.execPath, [script, ...arguments_], {
    encoding: "utf8"
  });
}

test("the default build path validates but does not refresh tracked data", async () => {
  const before = await readFile(stats, "utf8");
  const result = run();
  const after = await readFile(stats, "utf8");

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Using committed project statistics/);
  assert.equal(after, before);
});

test("unknown arguments fail closed without changing tracked data", async () => {
  const before = await readFile(stats, "utf8");
  const result = run("--unknown");
  const after = await readFile(stats, "utf8");

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Unknown argument/);
  assert.equal(after, before);
});

test("duplicate refresh arguments fail before any network request", async () => {
  const before = await readFile(stats, "utf8");
  const result = run("--refresh", "--refresh");
  const after = await readFile(stats, "utf8");

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /may be specified only once/);
  assert.equal(after, before);
});

const inventory = [
  { kind: "bridge", fingerprint: "A".repeat(40) },
  { kind: "public", type: "exit", fingerprint: "B".repeat(40), country: "Japan", asn: "AS1", os: "🐧 Linux", ipv6: "2001:db8::1" },
  { kind: "public", type: "middle", fingerprint: "C".repeat(40), country: "Japan", asn: "AS1", os: "Linux", ipv6: "" },
  { kind: "public", type: "middle", fingerprint: "D".repeat(40), country: "Chile", asn: "AS2", os: "🍃 Haiku", comingSoon: true }
];

test("inventory counts match dashboard semantics without depending on HTML", () => {
  assert.deepEqual(summarizeRelayInventory(inventory), {
    nodes: 4, public_relays: 3, bridges: 1, exits: 1,
    countries: 2, autonomous_systems: 2, platforms: 2, tor_platforms: 2, ipv6_enabled: 2
  });
});

test("Tor platform names can differ from the host OS", () => {
  const relays = inventory.map((item, i) => i === 2 ? { ...item, torPlatform: "ShinobiUtsusemi" } : item);
  assert.deepEqual(summarizeRelayInventory(relays), { ...summarizeRelayInventory(inventory), tor_platforms: 3 });
});

test("malformed or duplicate inventory entries fail instead of publishing partial counts", () => {
  for (const invalid of [
    {}, [], [null], [{ kind: "unknown" }],
    [{ ...inventory[1], fingerprint: "bad" }],
    [inventory[0], { ...inventory[0], fingerprint: "a".repeat(40) }],
    [{ ...inventory[1], country: undefined }],
    [{ ...inventory[1], asn: "" }],
    [{ ...inventory[1], torPlatform: " " }],
    [{ ...inventory[1], os: null }],
    [{ ...inventory[1], type: "unknown" }],
    [{ ...inventory[1], ipv6: true }]
  ]) {
    assert.throws(() => summarizeRelayInventory(invalid), /Shinobi Relays/);
  }
});

test("refresh writes a complete snapshot and preserves it when any source is invalid", async t => {
  const directory = await mkdtemp(join(tmpdir(), "project-stats-test-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  await mkdir(join(directory, "scripts"));
  await mkdir(join(directory, "data"));
  for (const name of ["fetch-project-stats.mjs", "relay-inventory.mjs"]) {
    await copyFile(new URL(name, import.meta.url), join(directory, "scripts", name));
  }
  const snapshot = join(directory, "data", "project_stats.json");
  const before = await readFile(stats, "utf8");
  const current = JSON.parse(before);
  const releaseURL = "https://api.github.com/repos/r3bo0tbx1/tor-guard-relay/releases/latest";
  const pullsURL = "https://hub.docker.com/v2/repositories/r3bo0tbx1/onion-relay/";
  const inventoryURL = "https://raw.githubusercontent.com/r3bo0tbx1/shinobi-relays/main/src/data/relays.json";
  const responses = {
    [releaseURL]: { tag_name: "v9.0.0" },
    [pullsURL]: { pull_count: current.tor_guard_relay.docker_pulls + 100 },
    [inventoryURL]: inventory
  };

  for (const scenario of ["success", "inventory", "release", "pulls", "json"]) {
    await t.test(scenario, async () => {
      await writeFile(snapshot, before);
      const body = structuredClone(responses);
      if (scenario === "inventory") body[inventoryURL] = [];
      if (scenario === "release") body[releaseURL] = {};
      if (scenario === "pulls") body[pullsURL].pull_count = current.tor_guard_relay.docker_pulls - 1;
      const mock = `const responses = ${JSON.stringify(body)};
        globalThis.fetch = async url => {
          if (!Object.hasOwn(responses, url)) throw new Error('Unexpected URL: ' + url);
          return { ok: true, text: async () => ${scenario === "json" ? "'{invalid json'" : "JSON.stringify(responses[url])"} };
        };`;
      const result = spawnSync(process.execPath, [
        "--import", `data:text/javascript,${encodeURIComponent(mock)}`,
        join(directory, "scripts", "fetch-project-stats.mjs"), "--refresh"
      ], { encoding: "utf8" });
      const after = await readFile(snapshot, "utf8");

      if (scenario === "success") {
        assert.equal(result.status, 0, result.stderr);
        const updated = JSON.parse(after);
        assert.deepEqual(updated.shinobi_relays, summarizeRelayInventory(inventory));
        assert.equal(updated.tor_guard_relay.release, "v9.0.0");
        assert.equal(updated.tor_guard_relay.docker_pulls, responses[pullsURL].pull_count);
        assert.equal(updated.tor_guard_relay.docker_pulls_formatted, responses[pullsURL].pull_count.toLocaleString("en-US"));
        assert.notEqual(updated.verified_at, current.verified_at);
      } else {
        assert.notEqual(result.status, 0);
        assert.match(result.stderr, /committed data is unchanged/);
        assert.equal(after, before);
      }
    });
  }
});
