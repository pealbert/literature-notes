# Maturitní knihovna

- **Content.** Write UI text in Czech. For literary terms, use the [glossary](GLOSSARY.md). For new books, genres, devices or questions, follow the [contribution guide](CONTRIBUTING.md).
- **Code.** Keep components in `src/components`, logic in `src/lib` and shared constants in `src/constants`. Put named types and props in `src/types.ts`. Use `interface` for object shapes and `type` for unions and other aliases.
- **UI.** Reuse the shadcn/ui components. In `src/index.css`, nest selectors and media queries, prefer `@apply` with named Tailwind utilities and use OKLCH for new colors. Check both themes at 320 px and desktop widths. Verify accessible names, keyboard navigation and focus after actions.
- **URLs.** Keep Czech book slugs and English paths, as in `/books/maly-princ/characters`. When changing routes, check both [route matching](src/lib/routes.ts) and [generated pages](src/static-pages.tsx) so invalid paths still return 404.
- **Verification.** Keep tests in `tests/`. Reproduce a bug with a failing test before fixing it. Follow the [validation steps](CONTRIBUTING.md#kontrola). For changes to shipped code, compare the initial JS size and gzip size before and after. Investigate growth near the 500 kB warning threshold.
- **Scope.** Preserve existing edits and leave changes unstaged and uncommitted unless requested.

## Clean code

Apply these guidelines when writing or refactoring code. Adapted from [wojteklu’s summary of Robert C. Martin’s Clean Code](https://gist.github.com/wojteklu/73c6914cc446146b8b533c0988cf8d29).

- **Scope cleanup.** Trace bugs to their cause. Simplify the code you touch in small steps. Preserve visible behavior, URLs, storage keys and flashcard IDs during refactors.
- **Name concepts.** Use searchable domain terms. Give unexplained thresholds and complex conditions meaningful names. Prefer positive conditions and early returns when they reduce nesting.
- **Focus functions.** Give each function or component one clear job. Pass only the inputs it needs. Split unrelated operations selected by a boolean flag.
- **Isolate effects.** Keep filtering, scoring and date calculations pure. Pass in values such as today’s date. Keep storage, timers and asynchronous work at the boundary, with explicit cleanup.
- **Keep data simple.** Prefer plain records and narrow interfaces. Validate external data once where it enters the app. Keep configuration near its owner.
- **Organize for reading.** Group related helpers and declare values near their use. Explain surprising constraints in comments. Remove stale comments and commented-out code.
- **Review changes.** If one rule requires edits in several places, look for a shared implementation. Avoid abstractions built for hypothetical cases.
- **Test behavior.** Cover one scenario per test. Keep related assertions together. Control time, randomness and stored state so tests run independently and repeatably.

<!--VITE PLUS START-->

## Using Vite+, the Unified Toolchain for the Web

This project is using Vite+, a unified toolchain built on top of Vite, Rolldown, Vitest, tsdown, Oxlint, Oxfmt, and Vite Task. Vite+ wraps runtime management, package management, and frontend tooling in a single global CLI called `vp`. Vite+ is distinct from Vite, and it invokes Vite through `vp dev` and `vp build`. Run `vp help` to print a list of commands and `vp <command> --help` for information about a specific command.

Docs are local at `node_modules/vite-plus/docs` or online at <https://viteplus.dev/guide/>.

## Built-in Commands vs Scripts

`vp <name>` runs a built-in command. `vp run <name>` runs a `package.json` script or a `vite.config.ts` task. Scripts cannot overwrite built-ins, so `vp dev` and `vp run dev` may do different things. Check `package.json` and `vite.config.ts` first, and run `vp run <name>` when the project defines a script or task with that name.

## Running Scripts

Run TypeScript and JavaScript files with `vpx <file>`, for example `vpx ./scripts/seed.ts --dry-run`. It handles enums, decorators, JSX, and tsconfig `paths`, so do not add `tsx` or `ts-node` to run scripts. `vpx --watch <file>` reruns the file when a file it uses changes, in place of `tsx watch`. `vp node <file>` runs plain Node.js.

## Tool Versions

Run `vp toolchain` to show versions and relationships in the active Vite+
release. Add a tool name to select part of the graph. For example, run
`vp toolchain vite`. Use `--global` to ignore the local `vite-plus` package. Use
`vp why <package>` to show the package-manager dependency graph.

## Review Checklist

- [ ] Run `vp install` after pulling remote changes and before getting started.
- [ ] Run `vp check` and `vp test` to format, lint, type check and test changes.
- [ ] Check if there are `vite.config.ts` tasks or `package.json` scripts necessary for validation, run via `vp run <script>`.
- [ ] If setup, runtime, or package-manager behavior looks wrong, run `vp env doctor` and include its output when asking for help.

<!--VITE PLUS END-->
