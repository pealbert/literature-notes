import path from "node:path";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, runnerImport } from "vite-plus";

const resolve = { alias: { "@": path.resolve(import.meta.dirname, "./src") } };

export default defineConfig({
	plugins: [
		react({ compiler: true }),
		tailwindcss(),
		{
			name: "static-pages",
			apply: "build",
			async writeBundle({ dir }) {
				if (!dir) return;

				const { module } = await runnerImport<typeof import("./src/static-pages")>(
					"./src/static-pages.tsx",
					{ configFile: false, resolve },
				);

				await module.writePages(dir);
			},
		},
	],
	resolve,

	fmt: {
		ignorePatterns: ["node_modules/**", "dist/**"],
		useTabs: true,
		singleQuote: false,
		sortImports: true,
		sortTailwindcss: {
			stylesheet: "./src/index.css",
			functions: ["clsx", "cn", "cva"],
			preserveDuplicates: false,
		},
		sortPackageJson: true,
	},

	lint: {
		ignorePatterns: ["node_modules/**", "dist/**"],
		jsPlugins: [
			{
				name: "vite-plus",
				specifier: "vite-plus/oxlint-plugin",
			},
		],
		rules: {
			"vite-plus/prefer-vite-plus-imports": "error",
		},
		options: {
			typeAware: true,
			typeCheck: true,
		},
	},

	staged: {
		"*": "vp check --fix",
	},
});
