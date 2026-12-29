# Global engineering principles

- Do not preserve backward compatibility. Remove obsolete paths instead of adding compatibility layers, fallbacks, or migrations.
- Choose the simplest implementation that fully meets the current requirements. Avoid speculative abstractions, configuration, and indirection.
- Grow the system in layers. Start with the smallest version that works end to end, then add each new capability on top of a working product. Never trade a working product for unfinished complexity.
- Keep components modular and concerns clearly separated.
- Prefer established, well-maintained libraries when they reduce overall complexity or improve reliability. Do not reimplement common functionality without a clear reason.
- Use the dependencies already in the project before writing a custom implementation or adding packages. Do not assume a library lacks a capability without checking its documentation and types.
- Make architectural decisions for the long term. Do not accept a temporary workaround that is intended to be replaced later.
- Add tests only when they protect meaningful behavior, edge cases, or known failures. Do not add tests just because code changed. Tests must not merely repeat the implementation, assert changed constants, or copy production logic into mocks. Use existing tests and relevant checks when a new test adds no distinct regression coverage.
- Fix the root cause. Do not add after-the-fact checks, AI judges, or retry loops that hide it. Safety limits are not band-aids.
- Use plain names and words that say what a thing does, not industry jargon.
- When an action is blocked (limits, credits, permissions), show an inline message with the numbers and the next step, not only a toast or a disabled button.
- In interfaces, say less. Do not repeat information that is already on screen.

# Browsers

- When you drive a browser yourself, to check a page, take screenshots or measure a layout, use [Aside](https://aside.com): run `aside guide repl`, then `aside repl`. It has a Playwright-style API and sets any window size.
- Do not install Playwright or Chrome for Testing for this work. Aside is Chromium only, so use Playwright to check WebKit or Firefox. A project's own test suites and CI keep their browsers.

# Pull requests

- After opening a pull request, turn on Auto-fix for it without asking, where the app offers it.
- Then review the pull request with these four skills: /code-review, /thermo-nuclear-code-quality-review, /review-council and /simplify. Fix the findings that hold up after checking them, then verify, commit and push.
