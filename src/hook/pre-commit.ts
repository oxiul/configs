// oxlint-disable no-console
import { spawn } from "node:child_process";

import { Listr } from "listr2";
import type { DefaultRenderer, SimpleRenderer } from "listr2";

import { parse } from "../config/parse";
import { runTask } from "../run-task";

const failedOutputs = new Map<string, string>();

try {
	const config = await parse();
	if (config.preCommitCommands && config.preCommitCommands.length !== 0) {
		const tasks = new Listr<
			unknown,
			typeof DefaultRenderer,
			typeof SimpleRenderer
		>(
			config.preCommitCommands.map((command) => ({
				rendererOptions: {
					outputBar: 5,
					persistentOutput: false,
				},
				task: (_ctx, task) =>
					runTask(
						spawn(command, {
							// oxlint-disable-next-line node/no-process-env
							env: { ...process.env, FORCE_COLOR: "1" },
							shell: true,
							stdio: ["ignore", "pipe", "pipe"],
						}),
						task.stdout(),
						(output) => {
							failedOutputs.set(command, output);
						},
					),
				title: command,
			})),
			{
				concurrent: false, // set true to run in parallel
			},
		);
		await tasks.run();
	} else {
		console.log(`No commands in pre-commit list found`);
	}
} catch {
	for (const [command, output] of failedOutputs) {
		console.error(`\n✖ Output of "${command}"\n${output}`);
	}
	console.error(
		`${failedOutputs.size} tasks failed: ${[...failedOutputs.keys()].join(", ")}`,
	);
	// oxlint-disable-next-line unicorn/no-process-exit
	process.exit(1);
}
