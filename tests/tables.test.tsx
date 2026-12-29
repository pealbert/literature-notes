import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";

import { Tables } from "@/components/Tables";
import { tableViews } from "@/constants/tables";

describe("zobrazení rychlých tabulek", () => {
	beforeEach(() => {
		vi.stubGlobal("localStorage", { getItem: () => null });
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it.each([
		["authors", "18 autorů", "Život a tvorba"],
		["books", "20 děl", "První vydání nebo uvedení"],
		["devices", "48 pojmů", "Funkce v textu"],
		["genres", "51 žánrů", "Příklady děl"],
	])("zachová v seznamu i tabulce pořadí a počet položek pro %s", (view, count, detail) => {
		const search = "view=" + view;
		const list = renderToStaticMarkup(<Tables mobile search={search} />);
		const table = renderToStaticMarkup(<Tables mobile={false} search={search} />);
		const titles = Array.from(list.matchAll(/<h2>(.*?)<\/h2>/gs), (match) => match[1]);
		const rows = Array.from(
			table.matchAll(/<th[^>]*scope="row"[^>]*>(.*?)<\/th>/gs),
			(match) => match[1],
		);

		expect(titles).toHaveLength(Number.parseInt(count, 10));
		expect(rows).toEqual(titles);
		expect(list).toContain(count);
		expect(table).toContain(count);
		expect(list).toContain(detail);
		expect(list).toContain("Rozbalit vše");
		expect(table).not.toContain("Rozbalit vše");
		expect(list).not.toContain("<table ");
		expect(table).not.toContain("<h2>");
	});

	it("u Čapka připomene všech pět období tvorby", () => {
		const html = renderToStaticMarkup(<Tables mobile={false} search="view=authors&q=capek" />);
		for (const title of ["Boží muka", "Krakatit", "Zahradníkův rok", "Hordubal", "Matka"])
			expect(html.includes(title), title).toBe(true);
	});

	it.each([true, false])("ukáže výslovnost jen u vybraných autorů (mobil: %s)", (mobile) => {
		const html = renderToStaticMarkup(<Tables mobile={mobile} search="view=authors" />);
		expect(html).toContain("[viljem šejkspír]");
		expect(html).toContain("[antoan de sentegziperi]");
		expect(html).toContain("Karel Čapek</");
		expect(html).toContain("Karel Jaromír Erben</");

		const result = renderToStaticMarkup(
			<Tables mobile={mobile} search="view=authors&q=sejkspir" />,
		);
		expect(result).toContain("1 autor");
		expect(result).toContain("William Shakespeare");
		expect(result).toContain('href="/books/hamlet"');
		expect(result).toContain('href="/books/romeo-a-julie"');
	});

	it("přiřadí údaje Hamleta ke správným pojmenovaným sloupcům bez ohledu na pořadí", () => {
		const books = tableViews.find((view) => view.id === "books")!;
		const html = renderToStaticMarkup(<Tables mobile={false} search="view=books&q=hamlet" />);
		const headings = Array.from(
			html.matchAll(/<th[^>]*scope="col"[^>]*>(.*?)<\/th>/gs),
			(match) => match[1],
		);
		const values = Array.from(html.matchAll(/<td[^>]*>(.*?)<\/td>/gs), (match) => match[1]);
		const row = Object.fromEntries(
			headings.slice(1).map((heading, index) => [heading, values[index]]),
		);

		expect(books.columns).toMatchObject({ form: "Výrazová forma", genre: "Žánr" });
		expect(row).toEqual({
			Autor: "William Shakespeare",
			"První vydání nebo uvedení": expect.stringContaining("první tisk 1603"),
			"Literární druh": "Drama",
			"Výrazová forma": "Převážně veršovaná forma",
			Žánr: "převážně veršovaná renesanční tragédie pomsty",
		});
	});

	it("skryje hromadné rozbalení u prázdného seznamu", () => {
		const html = renderToStaticMarkup(<Tables mobile search="view=genres&q=xyzxyz" />);

		expect(html).toContain("Žádný výsledek.");
		expect(html).not.toContain("Rozbalit vše");
		expect(html).not.toContain("Sbalit vše");
	});

	it("respektuje uloženou volbu i při otevření odkazu z hledání", () => {
		vi.stubGlobal("localStorage", { getItem: () => "list" });
		const html = renderToStaticMarkup(<Tables mobile={false} search="view=devices&q=cekám+ráno" />);

		expect(html).toContain("1 pojem");
		expect(html).toContain("Anafora");
		expect(html).toContain("<mark");
		expect(html).not.toContain("Alegorie");
	});

	it("použije uloženou tabulku i na mobilu a neztratí odkazy na díla", () => {
		vi.stubGlobal("localStorage", { getItem: () => "table" });
		const html = renderToStaticMarkup(<Tables mobile search="view=genres&q=farma+zvirat" />);

		expect(html).toContain("2 žánry");
		expect(html).toContain("<table ");
		expect(html).toContain('href="/books/farma-zvirat"');
	});

	it("při neplatné volbě zachová mobilní seznam", () => {
		vi.stubGlobal("localStorage", { getItem: () => "unknown" });
		const html = renderToStaticMarkup(<Tables mobile search="view=books&q=hamlet" />);

		expect(html).toContain("1 dílo");
		expect(html).toContain('href="/books/hamlet"');
		expect(html).toContain("William Shakespeare");
		expect(html).toContain("Převážně veršovaná forma");
		expect(html).toContain("renesanční tragédie pomsty");
	});
});
