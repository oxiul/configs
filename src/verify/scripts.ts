import { spawn } from "node:child_process";

import { DefaultRenderer, Listr } from "listr2";
import type { SimpleRenderer } from "listr2";

import { runTask } from "../run-task";

const forceColorByDepth: Partial<Record<number, string>> = {
	24: "3",
	4: "1",
	8: "2",
};

export const verifyScripts = async ({ scripts }: { scripts: string[] }) => {
	const { env, stdout: terminal } = process;
	// We'll get in the loop if we don't have a shortcut for ourselves here
	if (env.CI || env.OXIUL_VERIFY_RUNNING === "1") {
		return;
	}

	const scriptEnv = {
		...env,
		// The script sees pipes, so pass along the terminal's color support.
		FORCE_COLOR:
			env.FORCE_COLOR ??
			(terminal.isTTY
				? forceColorByDepth[terminal.getColorDepth()]
				: undefined),
		OXIUL_VERIFY_RUNNING: "1",
	};
	const failedOutputs: string[] = [];
	const tasks = new Listr<
		unknown,
		typeof DefaultRenderer,
		typeof SimpleRenderer
	>(
		scripts.map((name) => ({
			rendererOptions: { outputBar: 10 },
			task: (_ctx, task) =>
				runTask(
					spawn("bun", ["run", "--", name], {
						env: scriptEnv,
						stdio: ["ignore", "pipe", "pipe"],
					}),
					task.stdout(),
					(output) => {
						failedOutputs.push(`Output of "${name}":\n${output.trimEnd()}`);
					},
				),
			title: name,
		})),
		{
			collectErrors: true,
			exitOnError: false,
			rendererOptions: { collapseErrors: false },
		},
	);
	await tasks.run();
	if (tasks.errors?.length) {
		const failed = tasks.errors.map(({ path }) => path.join(" > ")).join(", ");
		const message = `Verification scripts failed: ${failed}`;
		throw new Error(
			tasks.rendererClass === DefaultRenderer
				? [message, ...failedOutputs].join("\n")
				: message,
		);
	}
};
