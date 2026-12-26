import path from "node:path";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, runnerImport, type Plugin } from "vite-plus";

import { storageKeys } from "./src/constants/storage";
import type { BookRecord, BookSource } from "./src/types";

const resolve = { alias: { "@": path.resolve(import.meta.dirname, "./src") } };

// Markdown already provides the full text for the reader and library search.
function bookMetadata(book: BookRecord): BookRecord {
	const { id, title, author, category, summary } = book;
	const { firstPublicationOrPerformance } = book.edition;
	const { literaryType, form, genre } = book.classification;
	const { question } = book.oralExam;

	return {
		id,
		title,
		author,
		category,
		summary,
		edition: { firstPublicationOrPerformance },
		classification: { literaryType, form, genre },
		oralExam: { question },
	};
}

const bookMetadataPlugin: Plugin = {
	name: "book-metadata",
	enforce: "pre",
	transform(code, id) {
		if (id.endsWith(".json?references")) {
			const sources = JSON.parse(code).sources.map(({ label, href }: BookSource) => ({
				label,
				href,
			}));
			return { code: `export default ${JSON.stringify(sources)};`, moduleType: "js" };
		}
		if (!id.endsWith(".json?book")) return;

		const metadata = bookMetadata(JSON.parse(code));
		return { code: `export default ${JSON.stringify(metadata)};`, moduleType: "js" };
	},
};

export default defineConfig({
	define: { "import.meta.env.VITE_THEME_KEY": JSON.stringify(storageKeys.theme) },
	plugins: [
		react({ compiler: true }),
		tailwindcss(),
		bookMetadataPlugin,
		{
			name: "static-pages",
			apply: "build",
			async writeBundle({ dir }) {
				if (!dir) return;

				const { module } = await runnerImport<typeof import("./src/static-pages")>(
					"./src/static-pages.tsx",
					{ configFile: false, resolve, plugins: [bookMetadataPlugin] },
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
