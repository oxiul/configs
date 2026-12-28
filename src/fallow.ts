import type { CodeConfigInput } from "fallow/config";

export const getConfig = ({
	ignorePatterns = [],
	rules,
	supportEntry = [],
	...config
}: CodeConfigInput = {}): CodeConfigInput => ({
	duplication: { enabled: false },
	failOnParseError: true,
	ignorePatterns: [".history/**", ...ignorePatterns],
	minimumVersion: "4.1.0",
	rules: {
		"circular-dependency": "error",
		"duplicate-export": "off",
		"duplicate-export-alias": "error",
		"package-cycle": "error",
		"re-export-cycle": "error",
		"stale-suppression": "error",
		"unlisted-binary": "error",
		"unlisted-dependency": "error",
		"unresolved-catalog-reference": "error",
		"unresolved-import": "error",
		"unused-catalog-entry": "error",
		"unused-class-member": "error",
		"unused-dependency": "error",
		"unused-dev-dependency": "error",
		"unused-enum-member": "error",
		"unused-export": "error",
		"unused-file": "error",
		"unused-namespace-member": "error",
		"unused-type": "error",
		...rules,
	},
	supportEntry: ["**/*.config.{js,cjs,mjs,ts,cts,mts}", ...supportEntry],
	...config,
});
