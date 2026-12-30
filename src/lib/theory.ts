import type { BookSection, TheoryChapter } from "@/types";

const texts = import.meta.glob<string>("@/data/theory/*.md", { query: "?raw", import: "default" });
const cache = new Map<string, Promise<BookSection[]>>();

export function loadTheory(chapter: TheoryChapter) {
	let pending = cache.get(chapter.id);
	if (!pending) {
		pending = texts["/src/data/theory/" + chapter.id + ".md"]().then((raw) => {
			const sections = raw
				.replace(/\r/g, "")
				.split(/^## /m)
				.slice(1)
				.map((part) => {
					const cut = part.indexOf("\n");
					const id = part.slice(0, cut).trim();
					return { id, title: chapter.sections[id], text: part.slice(cut).trim() };
				});
			const ids = Object.keys(chapter.sections);
			if (sections.length !== ids.length || sections.some((s, i) => s.id !== ids[i] || !s.text))
				throw Error("Neúplná kapitola " + chapter.title);
			return sections;
		});
		cache.set(chapter.id, pending);
	}
	return pending;
}

export const theoryKeywords: Record<string, string[]> = {
	vocabulary: ["lexikum", "lexém"],
	disciplines: ["lexikologie", "frazeologie", "etymologie", "sémantika", "lexikografie"],
	naming: ["sousloví"],
	phraseology: ["frazém", "frazeologismus", "ustálené spojení"],
	meaning: ["slova jednoznačná", "slova mnohoznačná", "víceznačnost", "polysémní"],
	"semantic-relations": [
		"synonymie",
		"antonymie",
		"homonymie",
		"paronymie",
		"synonyma",
		"antonyma",
		"homonyma",
		"úplná homonyma",
		"částečná homonyma",
		"tvarová homonymie",
		"paronyma",
	],
	hierarchy: ["hyperonyma", "hyponyma", "kohyponyma", "nadřazená", "podřazená", "souřadná"],
	factors: ["subjektivní", "objektivní", "slohotvorní činitelé"],
	functions: [
		"dorozumívací",
		"informační",
		"vzdělávací",
		"řídicí",
		"správní",
		"estetická",
		"přesvědčovací",
	],
	"functional-styles": [
		"prostěsdělovací",
		"publicistický",
		"odborný",
		"administrativní",
		"umělecký",
		"esejistický",
		"řečnický",
	].map((s) => s + " styl"),
	procedures: ["informační", "vyprávěcí", "popisný", "výkladový", "úvahový"].map(
		(s) => s + " postup",
	),
	forms: [
		"zpráva",
		"oznámení",
		"vypravování",
		"vyprávění",
		"popis",
		"charakteristika",
		"úvaha",
		"výklad",
	],
	kinds: ["epika", "lyrika", "drama", "próza", "poezie"],
	devices: ["tropus", "figura", "metafora", "anafora"],
	genres: ["příběh", "korespondence", "otevřená korespondence"],
	lyric: [
		"náladová",
		"impresivní",
		"osobní",
		"intimní",
		"úvahová",
		"reflexivní",
		"meditativní",
		"tvořivá",
		"kreativní",
	]
		.map((s) => s + " lyrika")
		.concat("lyrická báseň"),
	fantastic: ["sci-fi", "sci fi", "science fiction", "fantasy"],
	narrator: ["ich-forma", "er-forma", "lyrický mluvčí"],
	speech: ["promluva", "monolog", "dialog", "replika"],
	"reported-speech": ["přímá řeč", "nepřímá řeč", "nevlastní přímá řeč", "polopřímá řeč"],
	drama: ["výstup", "dějství", "jednání", "akt", "obraz", "přestávka"],
	verse: [
		"vázaný verš",
		"pravidelný verš",
		"volný verš",
		"blankvers",
		"sloka",
		"strofa",
		"přesah",
		"enjambement",
	],
	rhythm: ["versologie"],
	typography: ["kaligram", "akrostich"],
	rhyme: [
		"asonance",
		"sdružený",
		"střídavý",
		"přerývaný",
		"obkročný",
		"postupný",
		"tirádový",
		"AABB",
		"ABAB",
		"ABCB",
		"ABBA",
		"ABC ABC",
		"ABCD ABCD",
		"AAAA",
	],
	prosody: [
		"trochej",
		"daktyl",
		"daktylotrochej",
		"daktylotrochejský verš",
		"daktylostrochejský verš",
		"jamb",
	],
	modernism: ["modernismus"],
	rebels: ["anarchistická poezie", "generace anarchistických buřičů"],
	"czech-modernism": ["Manifest České moderny"],
	poetism: ["Devětsil"],
	surrealism: ["český surrealismus"],
};
