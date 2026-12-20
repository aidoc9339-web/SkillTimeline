# SkillTimeline

**스킬 타임라인** · Align animation, VFX, sound and damage cues against hit markers

[Download ZIP](https://github.com/aidoc9339-web/SkillTimeline/releases/latest) · [Engine adapters](engines/README.md) · [Sample](examples/input.json) · [JSON Schema](schema.json) · [Agents](#agents) · [MIT](LICENSE)

![SkillTimeline dashboard](docs/preview.png)

## 바로 사용하기

1. ZIP을 풀고 **index.html**을 엽니다. 서버나 API 키가 필요 없습니다.
2. 예제에서 오른쪽 편집 대상을 고르고 값을 수정한 뒤 **변경 적용**을 누르세요. JSON 버튼으로 여러 행을 함께 편집할 수 있습니다.
3. **설정 저장**으로 입력 파일을 보관합니다. 보고서는 분석 결과입니다. 내보내기 목록에서 개별 파일을 받을 수 있습니다. 새로고침 전 변경 사항을 저장하세요.

그룹별 hit를 기준으로 애니메이션·효과·소리의 오차를 검사합니다. offsetMs에는 의도한 선행·지연 시간을 넣습니다.



## Model and limits

Use one group per hit, each with a hit marker and accompanying animation, audio and vfx cues. Positive offsetMs intentionally follows the hit, negative leads it. Time starts at zero. Drift equals actual time minus hit time minus intended offset. Tolerance is inclusive. Frames are nearest zero-based markers. aligned.json proposes changes only where a unique anchor and an in-range target exist. Keep the original and inspect each change.

The packaged examples are synthetic. Results apply to the supplied data only. The chart is a preview. Use the complete report for analysis. The engine adapters transfer input JSON. Connect project-specific gameplay functions or capture data separately.

## CLI

Node 20+ with no runtime packages. From the extracted folder run

```sh
node cli.js run examples/input.json
node cli.js build examples/input.json new-output
node cli.js patch examples/input.json examples/changes.json
node --test
```

Use a dash for stdin. Build requires a fresh folder. Patch applies an array of path, before and after operations, rejects stale field values, validates and prints the revised input. It does not overwrite the source. --strict on run or build exits 1 for review findings. Invalid data exits 2. An intentionally problematic example may trigger review.

### SkillForge AI import

Use `node cli.js forge catalog.json` with a [SkillForge AI](https://github.com/aidoc9339-web/SkillForgeAI) catalog. Inspect the converted JSON and fill missing inputs before use. Imported settings are starting values. They do not establish runtime facts.

## Agents

Codex와 Antigravity는 첫 번째 경로, Claude Code는 두 번째 경로를 사용합니다. 경로를 실제 프로젝트에 맞춰 바꾸세요. 설치 후 새 세션에서 skilltimeline 스킬을 요청할 수 있습니다.

```sh
node install.js "/path/to/project/.agents/skills"
node install.js "/path/to/project/.claude/skills"
```

The installer bundles the CLI and examples and refuses to replace an existing skill. The optional MCP stdio server accepts supplied values and never opens arbitrary project paths. Tools are **skilltimeline_example**, **skilltimeline_run**, **skilltimeline_patch** and **skilltimeline_compile**. Ask for the example first, then pass data. Use an absolute path and merge only the entry you need.

```json
{"mcpServers":{"skilltimeline":{"command":"node","args":["/absolute/path/SkillTimeline/cli.js","mcp"]}}}
```

For Codex config.toml

```toml
[mcp_servers.skilltimeline]
command = "node"
args = ["/absolute/path/SkillTimeline/cli.js", "mcp"]
```

## Related tools

[SkillTrace](https://github.com/aidoc9339-web/SkillTrace) · [SkillStatus Lab](https://github.com/aidoc9339-web/SkillStatusLab) · [SkillTest](https://github.com/aidoc9339-web/SkillTest) · [SkillTooltip AI](https://github.com/aidoc9339-web/SkillTooltipAI) · [SkillSynergy](https://github.com/aidoc9339-web/SkillSynergy) · [SkillBoss Lab](https://github.com/aidoc9339-web/SkillBossLab) · [SkillPerformance](https://github.com/aidoc9339-web/SkillPerformance) · [SkillFormula](https://github.com/aidoc9339-web/SkillFormula) · [SkillMigration](https://github.com/aidoc9339-web/SkillMigration) · [SkillAudio](https://github.com/aidoc9339-web/SkillAudio) · [SkillRegression](https://github.com/aidoc9339-web/SkillRegression)
