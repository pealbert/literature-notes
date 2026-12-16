import catalogue from "@/data/json/index.json";

// Keep biographies in the tables chunk and use each author's first listed work.
const records = import.meta.glob<string>(["@/data/json/*.json", "!@/data/json/index.json"], {
	eager: true,
	import: "authorBiography",
});

export const biographies = new Map<string, string>();

for (const { file, author } of catalogue) {
	if (biographies.has(author)) continue;
	const text = records["/src/data/json/" + file];
	if (!text) throw new Error("Chybí životopis: " + author);
	biographies.set(author, text);
}
