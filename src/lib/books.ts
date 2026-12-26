import { sectionSlugs } from "@/constants/routes";
import { storageKeys } from "@/constants/storage";
import catalogue from "@/data/json/index.json";
import { readPref } from "@/lib/storage";
import type { Book, BookRecord, BookSection } from "@/types";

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

	return { ...data, sections: Array.from(sectionSlugs.values(), (id) => ({ id })) };
});

const readings = new Map<string, Promise<BookSection[]>>();

export function loadSections(book: Book) {
	let reading = readings.get(book.id);
	if (!reading) {
		const load = byTitle.get(slug(book.title))!;
		reading = load().then((md) => {
			const sections = md
				.replace(/\r/g, "")
				.split(/^## /m)
				.slice(1)
				.map((part) => {
					const cut = part.indexOf("\n");
					const title = part.slice(0, cut).trim();
					const id = sectionSlugs.get(slug(title));
					if (!id) throw new Error("Neznámá kapitola: " + title);
					return { id, title, text: part.slice(cut).trim() };
				});
			sections.push({ title: "Videa", id: "videos", text: "" });
			if (
				sections.length !== book.sections.length ||
				sections.some((s, i) => s.id !== book.sections[i].id)
			)
				throw new Error("Neúplný rozbor: " + book.title);
			return sections;
		});
		readings.set(book.id, reading);
	}
	return reading;
}

export const booksByTitle: readonly Book[] = books.toSorted((a, b) =>
	a.title.localeCompare(b.title, "cs"),
);
export const authors = Array.from(new Set(books.map((b) => b.author)));
export const bookUrl = (b: Book, section = "") => "/books/" + b.id + (section ? "/" + section : "");

export function readMarks(): Set<string> {
	try {
		const rows: unknown = JSON.parse(readPref(storageKeys.marks) ?? "[]");
		return new Set(
			Array.isArray(rows) ? books.filter((b) => rows.includes(b.id)).map((b) => b.id) : [],
		);
	} catch {
		return new Set();
	}
}
