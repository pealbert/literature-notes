import catalogue from "@/data/json/index.json";

interface RecordData {
	id: string;
	title: string;
	author: string;
	category: string;
	summary: string;
	authorBiography: string;
	edition: { firstPublicationOrPerformance: string };
	classification: { literaryType: string; genre: string };
	oralExam: { quote: string; quotePdfPage: number; question: string };
}
export function fold(value: string) {
	return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}
export function slug(value: string) {
	return fold(value)
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "");
}
const records = import.meta.glob<RecordData>("@/data/json/*.json", {
	eager: true,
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
export const books = catalogue.map((row) => {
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
			return { title, id: slug(title), text: part.slice(cut).trim() };
		});
	return { ...data, sections };
});
export type Book = (typeof books)[number];
export const authors = Array.from(new Set(books.map((b) => b.author)));
export const bookUrl = (b: Book, section = "") => "/kniha/" + b.id + (section ? "/" + section : "");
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
