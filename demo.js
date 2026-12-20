const demo = {
  version: 1,
  fps: 60,
  durationMs: 1500,
  toleranceMs: 35,
  cues: [
    { group: "burst", track: "animation", ms: 280, offsetMs: -40 },
    { group: "burst", track: "hit", ms: 400, offsetMs: 0 },
    { group: "burst", track: "vfx", ms: 410, offsetMs: 0 },
    { group: "burst", track: "audio", ms: 525, offsetMs: 0 },
    { group: "echo", track: "animation", ms: 870, offsetMs: -40 },
    { group: "echo", track: "hit", ms: 900, offsetMs: 0 },
    { group: "echo", track: "audio", ms: 895, offsetMs: 0 },
    { group: "echo", track: "vfx", ms: 945, offsetMs: 0 },
  ],
};
const meta = {
  i: 4,
  p: "SkillTimeline",
  title: "SkillTimeline",
  info: [
    "스킬 타임라인",
    "Align animation, VFX, sound and damage cues against hit markers",
    "Frames · timing drift",
    "그룹별 hit를 기준으로 애니메이션·효과·소리의 오차를 검사합니다. offsetMs에는 의도한 선행·지연 시간을 넣습니다.",
  ],
};
