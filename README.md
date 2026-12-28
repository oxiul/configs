# Configs

## Lint config

`getLintConfig` loads the plugins for enabled features from your project.
Install `eslint-plugin-package-json` for the default settings, or use
`packageJson: false`. The `tailwind`, `tanstackRouter` and `playwright` options
use `eslint-plugin-better-tailwindcss`, `@tanstack/eslint-plugin-router` and
`eslint-plugin-playwright`, respectively.

## Format config

A shared config for oxfmt

## Deps config

Use `getFallowConfig()` in your `fallow.config.ts`.

## GitHub Actions

Configure generation in `oxiul.config.ts`:

```ts
import type { Config } from "@oxiul/configs";

export default {
	workflows: {
		workflows: [], // Optional { name, workflow } objects for project workflows.
		jobs: {}, // Optional { jobName: <job> } object with CI jobs descriptions.
	},
} satisfies Config;
```

## Project verification

Run `oxiul verify` to require a pinned Bun version of at least 1.4.4,
a Node.js engine range starting at 26 or higher, and these exact scripts:

```ts
export default {
	verify: {
		verificationScripts: {
			deps: "fallow --code-config allow --skip-analyses health",
			"format:verify": "oxfmt --check",
			lint: "oxlint",
			"oxiul:verify": "oxiul verify",
			typecheck: "bun check",
			workflows: "oxiul workflows --verify",
		},
		scripts: {
			format: "oxfmt --write",
			"lint:fix": "oxlint --fix",
			"workflows:generate": "oxiul workflows --generate",
		},
	},
};
```

After validating `package.json`, `oxiul verify` runs the verification scripts in
the order shown. The nested `oxiul:verify` only validates `package.json`.
In CI (`CI` set), `oxiul verify` validates `package.json` and skips running scripts.

Add requirements or override commands in `oxiul.config.ts`:

```ts
export default {
	verify: {
		scripts: {
			build: "bun build src/index.ts",
		},
		verificationScripts: {
			lint: "oxlint --deny-warnings",
			test: "*", // Run the command from package.json.
		},
	},
} satisfies Config;
```

New verification scripts run after the defaults, in configuration order.
Use `scripts` for requirements that should only be validated. Existing
overrides of default verification scripts in `scripts` still work; an explicit
override in `verificationScripts` takes precedence. Use `*` in either group to
require a script with any command. Other scripts are left unchecked.

## Development

### Prerequisites

- Node.js (from `engines.node` field in `package.json`)
- Bun (from `packageManager` field in `package.json`)
