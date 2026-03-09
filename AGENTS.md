# Repository Guidelines

## Project Structure & Module Organization
`src/` contains the SDK source. `src/k3cloud.ts` implements the main `K3CloudClient`, `src/k3cloudtypes.ts` and `src/types/` hold request/response and domain types, and `src/index.ts` is the public export surface. `src/demo.ts` and `src/appDemo.ts` are local usage examples only; they are excluded from the TypeScript build. Compiled output is generated into `dist/` by `tsc`. Top-level docs live in `README.md`.

## Build, Test, and Development Commands
Use npm in this repository.

- `npm run build`: compile the library from `src/` to `dist/` and emit `.d.ts` files.
- `npm run start`: run `src/demo.ts` with `ts-node` for a basic SDK example.
- `npm run dev`: run `src/appDemo.ts` with `ts-node` for alternate local testing.
- `npm test`: currently a placeholder and exits with an error; do not treat it as real coverage.

Run `npm install` before local development if dependencies are missing.

## Runtime Requirements
Develop against a modern Node.js runtime that supports the current toolchain cleanly. Use the project dependencies in `package.json` with TypeScript 5.x and `ts-node`; prefer Node.js 18+ for local development and release validation.

## Coding Style & Naming Conventions
This is a strict TypeScript CommonJS package (`strict`, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`). Match the existing style:

- Use 4-space indentation.
- Use `PascalCase` for exported types and classes, `camelCase` for methods and variables.
- Keep API method names aligned with K3Cloud concepts such as `loginBySign`, `executeBillQuery`, and `switchOrg`.
- Prefer explicit TypeScript types on public APIs and keep `src/index.ts` as the stable export entry.

There is no configured ESLint or Prettier, so follow the surrounding file style and keep imports and JSDoc consistent with existing code.

## Public API Surface
Treat `src/index.ts` as the package contract. Any symbol exported there is part of the public SDK surface and requires extra care:

- avoid renaming exported classes, methods, or types without a compatibility plan;
- update `README.md` examples when exported signatures change;
- keep request and response typings backward compatible unless making an intentional versioned break.

## Session Management
Session handling is a core SDK behavior, not an implementation detail. Changes around `loginBySign`, cached `sessionId`, auto-login, or re-login behavior must preserve the current contract: callers should not need to manually manage sessions for normal API use. Document any behavior changes clearly in code comments and `README.md`.

## Error Handling Principles
Keep error behavior explicit and stable. When modifying request flow, preserve the existing distinction between network, authentication, server, request, and rate-limit (`429`) failures. New logic should surface actionable messages, avoid swallowing upstream context, and keep retry/session recovery behavior predictable.

## SDK Design Constraints
This repository is a reusable SDK, so changes should prioritize API stability over local convenience.

- Prefer additive changes over breaking changes.
- Keep transport, session, and serialization logic centralized in `src/k3cloud.ts`.
- Do not leak demo-only code from `src/demo.ts` or `src/appDemo.ts` into the public package.
- Preserve generated declaration quality; `npm run build` must continue emitting clean `.d.ts` files.

## Testing Guidelines
There is no automated test suite yet. Validate changes by:

- running `npm run build` to catch type and declaration regressions;
- exercising the relevant flow through `src/demo.ts` or `src/appDemo.ts`;
- updating `README.md` examples when public API behavior changes.

When adding tests later, place them under a dedicated `test/` or `src/__tests__/` directory and name files `*.test.ts`.

## Commit & Pull Request Guidelines
Recent history uses short conventional prefixes such as `feat:`, `fix:`, `docs:`, and `update:`. Keep commits focused and descriptive, for example `feat: add switchOrg request typing`.

Pull requests should summarize the API or behavior change, note any README updates, and include example usage when public methods or types change. If a change affects request/response serialization or session handling, call that out explicitly in the PR description.

## Publishing
This package publishes compiled output from `dist/` and limits published files via the `files` field in `package.json`. Before publishing:

- run `npm run build`;
- verify `dist/` contains updated `.js` and `.d.ts` output;
- bump the version in `package.json`;
- confirm the target registry in `publishConfig`;
- publish with `npm publish`.

Do not publish demo sources or incomplete type output.
