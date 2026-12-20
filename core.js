"use strict";
function assert(ok, msg) {
  if (!ok) throw Error(msg);
}
const unique = (arr) => new Set(arr).size === arr.length;
const idRule = { type: "string", pattern: "^[a-z][a-z0-9_]{0,39}$" };
const nameRule = {
  type: "string",
  pattern: "^\\S(?:[^\\u0000-\\u001f]*\\S)?$",
  minLength: 1,
  maxLength: 80,
};
const num = (minimum = 0, maximum = 600000, type = "integer") => ({
  type,
  minimum,
  maximum,
});
const str = { type: "string" };
const obj = (properties) => ({
  type: "object",
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});
const arr = (items, minItems = 0, maxItems = 500) => ({
  type: "array",
  items,
  minItems,
  maxItems,
});
function check(v, r, path = "$") {
  const need = (ok, why) => assert(ok, path + " " + why);
  if (r.const !== undefined) need(v === r.const, "expected " + r.const);
  if (r.enum) need(r.enum.includes(v), "expected " + r.enum.join("|"));
  switch (r.type) {
    case "object":
      need(v && typeof v === "object" && !Array.isArray(v), "expected object");
      for (const k of Object.keys(v))
        need(Object.hasOwn(r.properties, k), "unknown field " + k);
      for (const [k, sub] of Object.entries(r.properties))
        check(v[k], sub, path + "." + k);
      break;
    case "array":
      need(
        Array.isArray(v) && v.length >= r.minItems && v.length <= r.maxItems,
        "expected " + r.minItems + ".." + r.maxItems + " items",
      );
      v.forEach((a, i) => check(a, r.items, path + "[" + i + "]"));
      break;
    case "string":
      need(
        typeof v === "string" &&
          (!r.pattern || new RegExp(r.pattern).test(v)) &&
          (!r.maxLength || [...v].length <= r.maxLength),
        "invalid string",
      );
      break;
    case "integer":
    case "number":
      need(
        Number.isFinite(v) &&
          (r.type !== "integer" || Number.isInteger(v)) &&
          v >= r.minimum &&
          v <= r.maximum,
        "expected " + r.type + " " + r.minimum + ".." + r.maximum,
      );
      break;
    case "boolean":
      need(typeof v === "boolean", "expected boolean");
      break;
  }
}

const round = (x) => Math.round(x * 1e6) / 1e6;
const present = (a, key) =>
  assert(unique(a.map((s) => s[key])), "Duplicate " + key);
const byId = (a) => {
  present(a, "id");
  return new Map(a.map((s) => [s.id, s]));
};
function run(data) {
  check(data, schema);
  const issues = [],
    points = [],
    exports = {};
  const flag = (code, item, detail) => issues.push({ code, item, detail });
  const point = (label, value, note) =>
    points.push({
      label: String(label),
      value: round(value),
      note: String(note),
    });
  const file = (key, value) => (exports[key] = value);
  const details = compute(data, { flag, point, file });
  return {
    status: issues.length ? "review" : "valid",
    issues,
    points,
    ...details,
    artifacts: exports,
  };
}
function compile(data) {
  const { artifacts, ...report } = run(data);
  return { "engine/input.json": data, "review.json": report, ...artifacts };
}
function revise(data, edits) {
  assert(Array.isArray(edits) && edits.length > 0, "Expected edits[]");
  const result = structuredClone(data);
  for (const edit of edits) {
    const { path, before, after } = edit;
    assert(
      Array.isArray(path) && path.length && path.length <= 3,
      "Use a path array",
    );
    let parent = result;
    for (let i = 0; i < path.length; i++) {
      const key = path[i];
      assert(
        parent &&
          typeof parent === "object" &&
          Object.hasOwn(parent, key) &&
          (Array.isArray(parent)
            ? Number.isSafeInteger(key)
            : typeof key === "string"),
        "Invalid path",
      );
      if (i === path.length - 1) {
        assert(
          JSON.stringify(parent[key]) === JSON.stringify(before),
          "Stale value at " + path.join("."),
        );
        parent[key] = after;
      } else parent = parent[key];
    }
  }
  run(result);
  return result;
}

const schema = {
  type: "object",
  properties: {
    version: { const: 1 },
    fps: { type: "number", minimum: 1, maximum: 1000 },
    durationMs: { type: "integer", minimum: 1, maximum: 600000 },
    toleranceMs: { type: "number", minimum: 0, maximum: 1000000000 },
    cues: {
      type: "array",
      items: {
        type: "object",
        properties: {
          group: { type: "string", maxLength: 500, pattern: "\\S" },
          track: { enum: ["animation", "hit", "audio", "vfx"] },
          ms: { type: "integer", minimum: 0, maximum: 1000000000 },
          offsetMs: { type: "integer", minimum: -600000, maximum: 600000 },
        },
        required: ["group", "track", "ms", "offsetMs"],
        additionalProperties: false,
      },
      minItems: 1,
      maxItems: 1000,
    },
  },
  required: ["version", "fps", "durationMs", "toleranceMs", "cues"],
  additionalProperties: false,
};
function compute(d, { flag, point, file }) {
  const groups = new Map(),
    rows = [];
  for (const cue of d.cues) {
    if (!groups.has(cue.group)) groups.set(cue.group, []);
    groups.get(cue.group).push(cue);
  }
  for (const [key, cues] of groups) {
    const hits = cues.filter((c) => c.track === "hit");
    if (hits.length !== 1) flag("HIT_COUNT", key, hits.length);
    for (const t of ["animation", "vfx", "audio"])
      if (!cues.some((c) => c.track === t)) flag("MISSING", key, t);
    for (const c of cues) {
      const frame = Math.round((c.ms * d.fps) / 1000),
        target = hits.length === 1 ? hits[0].ms + c.offsetMs : null;
      const drift = target === null ? null : c.ms - target;
      if (
        c.ms >= d.durationMs ||
        (target !== null && (target < 0 || target >= d.durationMs))
      )
        flag("OUTSIDE", key, c.track);
      if (c.track === "hit" && c.offsetMs !== 0)
        flag("HIT_OFFSET", key, c.offsetMs);
      if (drift !== null && Math.abs(drift) > d.toleranceMs)
        flag("DRIFT", key + "." + c.track, drift);
      rows.push({ ...c, frame, driftMs: drift, suggestedMs: target });
    }
  }
  rows.sort((a, b) => a.ms - b.ms);
  for (const r of rows)
    point(
      r.group + " · " + r.track,
      r.ms,
      "F" + r.frame + " / Δ " + (r.driftMs ?? "?") + " ms",
    );
  file("timeline.json", rows);
  file("aligned.json", {
    ...d,
    cues: rows.map(({ suggestedMs, driftMs, frame, ...c }) => ({
      ...c,
      ms:
        c.track === "hit" ||
        suggestedMs === null ||
        suggestedMs < 0 ||
        suggestedMs >= d.durationMs
          ? c.ms
          : suggestedMs,
    })),
  });
  return {
    metrics: {
      groups: groups.size,
      cues: rows.length,
      maxDrift: Math.max(...rows.map((r) => Math.abs(r.driftMs ?? 0))),
    },
  };
}
function fromForge(src, second) {
  function rows(c) {
    assert(
      c?.version === 1 && Array.isArray(c.skills),
      "Expected Forge catalog",
    );
    return c.skills.map(({ id, name, damage, mana, cooldownMs, hits }) => ({
      id,
      name,
      damage,
      mana,
      cooldownMs,
      hits,
    }));
  }
  const skills = rows(src);
  const d = {
    version: 1,
    fps: 60,
    durationMs: Math.max(...src.skills.map((s) => s.endMs)),
    toleranceMs: 35,
    cues: src.skills.flatMap((s) =>
      Array.from({ length: s.hits }, (_, i) => ({
        group: s.id + "_" + i,
        track: "hit",
        ms: s.delayMs + i * s.intervalMs,
        offsetMs: 0,
      })),
    ),
  };
  run(d);
  return d;
}
const api = { schema, run, compile, revise, fromForge };
if (typeof module !== "undefined") module.exports = api;
