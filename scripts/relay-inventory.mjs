export function summarizeRelayInventory(relays) {
  if (!Array.isArray(relays) || relays.length === 0) {
    throw new Error("Shinobi Relays inventory must be a non-empty array");
  }

  const fingerprints = new Set();

  for (const relay of relays) {
    if (!relay || !["bridge", "public"].includes(relay.kind)) {
      throw new Error("Shinobi Relays inventory contains an unknown relay kind");
    }

    if (typeof relay.fingerprint !== "string" || !/^[0-9A-F]{40}$/i.test(relay.fingerprint)) {
      throw new Error("Shinobi Relays inventory contains an invalid fingerprint");
    }

    const fingerprint = relay.fingerprint.toUpperCase();
    if (fingerprints.has(fingerprint)) {
      throw new Error("Shinobi Relays inventory contains a duplicate fingerprint");
    }
    fingerprints.add(fingerprint);

    if (relay.kind === "public") {
      for (const key of ["country", "asn", "os"]) {
        if (typeof relay[key] !== "string" || !relay[key].trim()) {
          throw new Error(`Shinobi Relays public relay is missing ${key}`);
        }
      }
      if (relay.torPlatform !== undefined && (typeof relay.torPlatform !== "string" || !relay.torPlatform.trim())) {
        throw new Error("Shinobi Relays public relay has an invalid Tor platform name");
      }
      if (!["middle", "exit"].includes(relay.type)) {
        throw new Error("Shinobi Relays public relay has an unknown type");
      }
      if (relay.ipv6 !== undefined && typeof relay.ipv6 !== "string") {
        throw new Error("Shinobi Relays public relay has an invalid IPv6 value");
      }
    }
  }

  const publicRelays = relays.filter(relay => relay.kind === "public");
  const unique = values => new Set(values).size;

  const osName = relay => relay.os.replace(/^[^\p{L}\p{N}]+/u, "").trim();

  return {
    nodes: relays.length,
    public_relays: publicRelays.length,
    bridges: relays.length - publicRelays.length,
    exits: publicRelays.filter(relay => relay.type === "exit").length,
    countries: unique(publicRelays.map(relay => relay.country)),
    autonomous_systems: unique(publicRelays.map(relay => relay.asn)),
    platforms: unique(publicRelays.map(osName)),
    tor_platforms: unique(publicRelays.map(relay => relay.torPlatform?.trim() || osName(relay))),
    ipv6_enabled: relays.filter(relay => relay.kind === "bridge" || relay.ipv6).length
  };
}
