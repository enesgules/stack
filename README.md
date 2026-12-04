<p align="center"><img src="assets/cover.png" alt="stack" width="100%"></p>

# stack

My AI agent setup: global rules and the skills I wrote, symlinked into Claude Code and Codex. Terminal config is in [dotfiles](https://github.com/enesgules/dotfiles).

    git clone https://github.com/enesgules/stack ~/stack && ~/stack/install.sh

- `AGENTS.md` — global rules, linked as `~/.claude/CLAUDE.md` and `~/.codex/AGENTS.md`
- `skills/` — skills I wrote. Third-party skills are listed in `skill-lock.json` and installed again by `install.sh`. Add one with `npx skills add <owner/repo> -g -a claude-code codex -s <skill>`
- `skills/optimise-api-calls/` — finds the waterfall in a slow route's external and internal API calls (serial awaits, serial pages, duplicate lookups, per-request clients), fixes it, and proves the speed-up with `scripts/compare.mjs` (alternating before and after runs that must return the same result).
- `skills/clawd-animation/` — makes short Remotion videos of Clawd, the Claude Code pixel mascot, using a pixel prop, with restrained synthesized sound. `example/` is a finished one: Clawd taps through an app on a pixel phone.
- `skills/x-post-drafting/` — drafts X posts for developers and indie builders (value, build-in-public, launch, thread). The agent does not publish.
- `skills/review-council/` — a review panel. It picks the seats for a diff, runs them as parallel sub-agents, checks their findings, and gives one ranked verdict. Seats: `review-theo` (product and merge gate), `review-mitchellh` (architecture and correctness, plus simplification, incremental commits, API and documentation, and handoff passes), `review-dax` (scope and TypeScript style), `review-blow` (directness), `review-antirez` (complexity cost), `review-armin` (contracts and failures), `review-linus` (regressions and change hygiene), `review-poteto` (React rules, type design, tests), `review-yagiz` (performance), `review-ethan` (web performance), `review-burntsushi` (Rust correctness and API), `review-charlie` (Rust tools), `review-bagder` (security), `review-evilrabbit` (visual design), `review-benji` (flow and orientation), and Emil Kowalski's own `review-animations` (motion). Each seat is a lens built from that person's public reviews and writing (researched October and November 2026), not the person. The sources are in each seat's `references/research.md`. Only the council loads on its own. Call a single seat by name, for example `/review-bagder`.
- `skills/review-effect-council/` — the same panel for Effect (Effect-TS) code. Seats: `review-arnaldi` (Michael Arnaldi: Effect architecture), `review-kit` (Kit Langton: errors and data), `review-rhys` (Rhys Sullivan: Effect in a real product), and `review-ethan` (Ethan Niser: web performance). `review-council` seats them too when a diff imports `effect`.
- `install-cloud-skills.sh` — installs a focused set of these and third-party skills in Codex Cloud. Run it from the cloud environment's install script after checking out this repository.

## Install one skill

`optimise-github-actions` measures what each GitHub Actions job bills and how long CI takes, then cuts the waste and keeps the checks that matter.

    npx skills add enesgules/stack --skill optimise-github-actions

`optimise-api-calls` measures a slow route's external and internal API calls, shortens the critical path and times the old and new code against the real services.

    npx skills add enesgules/stack --skill optimise-api-calls

`x-post-drafting` drafts X posts (value, build-in-public, launch, thread) in 2 or 3 checked variants. It does not publish.

    npx skills add enesgules/stack --skill x-post-drafting

`review-council` and its seats review a diff, branch, or PR from sixteen expert lenses (nineteen with the Effect seats) and give one verdict. Install all seats with the council:

    npx skills add enesgules/stack --skill review-council review-theo review-mitchellh review-dax review-blow review-antirez review-armin review-linus review-poteto review-yagiz review-ethan review-burntsushi review-charlie review-bagder review-evilrabbit review-benji review-effect-council review-arnaldi review-kit review-rhys
    npx skills add emilkowalski/skills --skill review-animations
