import { sectionSlugs } from "@/constants/routes";
import catalogue from "@/data/json/index.json";
import type { Book, BookRecord } from "@/types";

export function fold(value: string) {
	return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

export function slug(value: string) {
	return fold(value)
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "");
}

const records = import.meta.glob<BookRecord>(["@/data/json/*.json", "!@/data/json/index.json"], {
	eager: true,
	query: "?book",
	import: "default",
});

const texts = import.meta.glob<string>("@/data/md/*.md", {
	eager: true,
	query: "?raw",
	import: "default",
});

const byFile = new Map(
	Object.entries(records).map(([file, record]) => [file.split("/").pop(), record]),
);
const byTitle = new Map(
	Object.entries(texts).map(([file, text]) => [slug(file.split("/").pop()!.slice(0, -3)), text]),
);

export const books: Book[] = catalogue.map((row) => {
	const data = byFile.get(row.file);
	const md = byTitle.get(slug(row.title));

	if (!md || !data) throw new Error("Chybí rozbor: " + row.title);

	const sections = md
		.replace(/\r/g, "")
		.split(/^## /m)
		.slice(1)
		.map((part) => {
			const cut = part.indexOf("\n");
			const title = part.slice(0, cut).trim();
			const key = slug(title);
			return { title, id: sectionSlugs.get(key) ?? key, text: part.slice(cut).trim() };
		});

	return { ...data, sections };
});

export const booksByTitle: readonly Book[] = books.toSorted((a, b) =>
	a.title.localeCompare(b.title, "cs"),
);
export const authors = Array.from(new Set(books.map((b) => b.author)));
export const bookUrl = (b: Book, section = "") => "/books/" + b.id + (section ? "/" + section : "");

export function shuffle<T>(values: readonly T[]) {
	const items = [...values];

	for (let i = items.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[items[i], items[j]] = [items[j], items[i]];
	}

	return items;
}

export function readPref(key: string) {
	try {
		return localStorage.getItem("cetba." + key);
	} catch {
		return null;
	}
}

export function savePref(key: string, value: string) {
	try {
		localStorage.setItem("cetba." + key, value);
	} catch {
		/* Session state still works. */
	}
}

export function readMarks(): string[] {
	try {
		const rows: unknown = JSON.parse(readPref("marks") ?? "[]");
		return Array.isArray(rows) ? books.filter((b) => rows.includes(b.id)).map((b) => b.id) : [];
	} catch {
		return [];
	}
}
