import { getConfig } from "./src/fallow.ts";

export default getConfig({
	// Oxlint loads this plugin by specifier.
	ignoreDependencies: ["oxlint-plugin-eslint"],
});
