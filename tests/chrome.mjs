import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtempDisposableSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { setTimeout as delay } from "node:timers/promises";

import { preview } from "vite-plus";

// Use a separate profile. No real bookmarks, settings or cookies are touched.
export async function launch() {
	const profile = mkdtempDisposableSync(join(tmpdir(), "literature-chrome-"));
	const executable =
		process.env.CHROME_PATH ??
		{
			win32: "C:/Program Files/Google/Chrome/Application/chrome.exe",
			darwin: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
		}[process.platform] ??
		"google-chrome";
	const chrome = spawn(
		executable,
		[
			"--headless=new",
			"--remote-debugging-port=0",
			"--user-data-dir=" + profile.path,
			"--no-first-run",
			"--disable-background-networking",
			"about:blank",
		],
		{ windowsHide: true, stdio: ["ignore", "ignore", "pipe"] },
	);
	await once(chrome, "spawn");
	const lines = createInterface({ input: chrome.stderr });
	let endpoint;
	for await (const line of lines) {
		if (line.startsWith("DevTools listening on ")) {
			endpoint = new URL(line.split(" ").at(-1));
			break;
		}
	}
	if (!endpoint) throw Error("Chrome se nespustil. Zkontroluj CHROME_PATH.");

	// Serve only generated HTML files, with no SPA fallback for invalid URLs.
	const server = await preview({
		configFile: false,
		appType: "mpa",
		preview: { host: "127.0.0.1", port: 0 },
	});
	const base = server.resolvedUrls.local[0];
	const initialized = new WeakSet();

	async function page(t, path) {
		const response = await fetch("http://" + endpoint.host + "/json/new?about:blank", {
			method: "PUT",
		});
		const { webSocketDebuggerUrl } = await response.json();
		const socket = new WebSocket(webSocketDebuggerUrl);
		await once(socket, "open");

		let id = 0;
		const pending = new Map();
		socket.onmessage = ({ data }) => {
			const message = JSON.parse(data);
			pending.get(message.id)?.(message);
			pending.delete(message.id);
		};
		function send(method, params = {}) {
			return new Promise((resolve, reject) => {
				pending.set(++id, ({ result, error }) =>
					error ? reject(Error(error.message)) : resolve(result),
				);
				socket.send(JSON.stringify({ id, method, params }));
			});
		}
		t.after(() => send("Page.close"));
		async function evaluate(expression) {
			const { result, exceptionDetails } = await send("Runtime.evaluate", {
				expression,
				returnByValue: true,
				awaitPromise: true,
			});
			if (exceptionDetails)
				throw Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
			return result.value;
		}
		async function wait(expression) {
			for (let retry = 0; retry < 80; retry++) {
				if (await evaluate(expression)) return;
				await delay(50);
			}
			throw Error("Nesplněná podmínka: " + expression);
		}
		async function click(selector) {
			const element = "document.querySelector(" + JSON.stringify(selector) + ")";
			await wait("!!" + element);
			await evaluate(element + ".click()");
		}
		if (!initialized.has(t)) {
			await send("Storage.clearDataForOrigin", {
				origin: new URL(base).origin,
				storageTypes: "local_storage",
			});
			initialized.add(t);
		}
		await send("Page.navigate", { url: new URL(path, base).href });
		await wait("!!document.querySelector('main')");
		return { send, evaluate, wait, click };
	}

	async function close() {
		await server.close();
		const socket = new WebSocket(endpoint);
		await once(socket, "open");
		const exit = once(chrome, "exit");
		socket.send(JSON.stringify({ id: 1, method: "Browser.close" }));
		await exit;
		profile.remove();
	}

	return { page, base, close };
}
