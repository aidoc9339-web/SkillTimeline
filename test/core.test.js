const test = require("node:test"),
  a = require("node:assert/strict");
const { spawnSync } = require("node:child_process"),
  api = require("../core"),
  sample = require("../examples/input.json");
const fresh = () => structuredClone(sample);
const run = (patch) => api.run({ ...fresh(), ...patch });
const has = (r, code) => r.issues.some((v) => v.code === code);
function cli(args, input) {
  return spawnSync(process.execPath, ["cli.js", ...args], {
    input,
    encoding: "utf8",
  });
}
test("schema published with CLI", () =>
  a.deepEqual(api.schema, require("../schema.json")));
test("invalid fields and wrong version rejected", () => {
  a.throws(() => run({ typo: true }));
  a.throws(() => run({ version: 2 }));
  a.equal(cli(["run", "-"], "{}").status, 2);
});
test("CLI and core agree", () => {
  const r = cli(["run", "examples/input.json", "--strict"]);
  a.deepEqual(JSON.parse(r.stdout), run());
  a.equal(r.status, run().issues.length ? 1 : 0);
});
test("guarded patch validates input and leaves source intact", () => {
  const changes = require("../examples/changes.json");
  a.notDeepEqual(api.revise(sample, changes), sample);
  a.throws(() => api.revise(sample, [{ ...changes[0], before: null }]));
});
test("new directories only", () =>
  a.equal(cli(["build", "examples/input.json", "examples"]).status, 2));
test("MCP initialization and run", () => {
  const request = [
    { method: "initialize", params: { protocolVersion: "2025-06-18" } },
    { method: "tools/list" },
    {
      method: "tools/call",
      params: {
        name: require("../package.json").name + "_run",
        arguments: { data: sample },
      },
    },
  ];
  const out = cli(
    ["mcp"],
    request
      .map((m, id) => JSON.stringify({ jsonrpc: "2.0", id, ...m }))
      .join("\n") + "\n",
  );
  const r = out.stdout
    .trim()
    .split("\n")
    .map((s) => JSON.parse(s).result);
  a.equal(r[0].protocolVersion, "2025-06-18");
  a.equal(r[1].tools.length, 4);
  a.deepEqual(JSON.parse(r[2].content[0].text), run());
});

test("drift and alignment", () => {
  a.equal(run().metrics.maxDrift, 125);
  a.equal(api.run(run().artifacts["aligned.json"]).issues.length, 0);
});
test("group missing hit", () =>
  a.ok(has(run({ cues: [sample.cues[0]] }), "HIT_COUNT")));
test("exact tolerance", () =>
  a.equal(run({ toleranceMs: 125 }).issues.length, 0));
test("end exclusive", () => a.ok(has(run({ durationMs: 945 }), "OUTSIDE")));
