import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";

import { renderToStaticMarkup } from "react-dom/server";

import { NotFound } from "@/components/NotFound";
import { nav, notFoundTitle, siteTitle } from "@/constants/navigation";
import { modes } from "@/constants/practice";
import { chapters, theoryUrl } from "@/constants/theory";
import { books, bookUrl } from "@/lib/books";

// Vercel serves these files at URLs without an extension and uses 404.html for misses.
export async function writePages(dir: string) {
	const html = await readFile(join(dir, "index.html"), "utf8");
	const paths = [
		...nav.filter((item) => item.id).map((item) => "/" + item.id),
		...chapters.flatMap((chapter) => [
			theoryUrl(chapter),
			...Object.keys(chapter.sections).map((id) => theoryUrl(chapter, id)),
		]),
		...modes.map((mode) => "/practice/" + mode.id),
		...books.flatMap((book) => [
			bookUrl(book),
			...book.sections.map((section) => bookUrl(book, section.id)),
		]),
	];

	await Promise.all(
		paths.map(async (path) => {
			if (!/^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(path)) throw new Error("Neplatná cesta: " + path);

			const file = join(dir, path + ".html");
			await mkdir(dirname(file), { recursive: true });
			await writeFile(file, html);
		}),
	);

	const fallback = renderToStaticMarkup(
		<main className="shell">
			<NotFound />
		</main>,
	);
	const notFound = html
		.replace("<title>" + siteTitle + "</title>", `<title>${notFoundTitle} – ${siteTitle}</title>`)
		.replace('<div id="app"></div>', `<div id="app">${fallback}</div>`);

	await writeFile(join(dir, "404.html"), notFound);
}
