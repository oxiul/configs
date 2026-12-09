import type { ChildProcessByStdio } from "node:child_process";
import { createInterface } from "node:readline";
import type { Readable, Writable } from "node:stream";

export const runTask = (
	child: ChildProcessByStdio<null, Readable, Readable>,
	window: Writable,
	onFailure: (output: string) => void,
) =>
	new Promise<void>((resolve, reject) => {
		let output = "";
		const onData = (chunk: string) => {
			output += chunk;
		};
		for (const stream of [child.stdout, child.stderr]) {
			stream.setEncoding("utf8").on("data", onData);
			// Listr counts writes rather than lines when sizing the output bar.
			createInterface({ crlfDelay: Infinity, input: stream }).on(
				"line",
				(line) => {
					if (line.length !== 0) {
						window.write(line);
					}
				},
			);
		}

		child.on("error", reject);
		child.on("close", (code, signal) => {
			if (code === 0) {
				return resolve();
			}
			onFailure(output);
			reject(
				new Error(signal ? `killed by ${signal}` : `exited with code ${code}`),
			);
		});
	});
