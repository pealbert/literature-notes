import { describe, expect, it } from "vite-plus/test";

import { devices } from "@/constants/devices";
import { searchDevices } from "@/lib/devices";

describe("tabulka tropů a figur", () => {
	it("rozlišuje tropy a všech pět skupin figur včetně podtypů", () => {
		const tropes = searchDevices("", "tropes");
		const figures = searchDevices("", "figures");

		expect(tropes).toHaveLength(22);
		expect(figures).toHaveLength(26);
		expect(new Set(figures.map((d) => d.group)).size).toBe(5);
		expect([...tropes, ...figures]).toEqual(searchDevices("  ", "all"));
		expect(new Set(devices.map((d) => d.name)).size).toBe(devices.length);
	});

	it("vyhledá alternativní názvy bez duplicit a zachová zařazení podle příručky", () => {
		expect(searchDevices("aposiopese", "figures")).toHaveLength(1);
		expect(searchDevices("aposiopese")).toEqual(searchDevices("apoziopeze"));
		expect(searchDevices("zvukosled", "figures")).toHaveLength(1);
		expect(searchDevices("onomatopoie")).toEqual(searchDevices("zvukosled"));
		expect(searchDevices("repetice", "figures")).toHaveLength(1);
		expect(searchDevices("dysfemismus", "tropes")).toHaveLength(1);
		expect(searchDevices("Tropus")).toEqual(searchDevices("", "tropes"));
	});

	it("u každého příkladu zvýrazňuje alespoň jednu část a popisuje její účinek", () => {
		for (const device of devices) {
			const parts = device.example.split("**");

			expect(parts.length).toBeGreaterThan(2);
			expect(parts.length % 2).toBe(1);
			expect(parts.filter((_, i) => i % 2 === 1).every((part) => part.trim())).toBe(true);
			expect(device.effect.trim()).not.toBe("");
		}
	});

	it.each([
		["  ZOSOBNENI ", "Personifikace (zosobnění)"],
		["figura zvukova", "Anafora"],
		["libozvuk", "Eufonie (libozvuk)"],
		["nelibozvuk", "Kakofonie (nelibozvuk)"],
		["paronomazie", "Paronomázie"],
		["podobenstvi", "Parabola (podobenství)"],
		["darebacku", "Kakofemismus"],
		["vecne souvislosti", "Metonymie"],
		["ctu capka", "Metonymie"],
		["zrychluje tempo", "Asyndeton (bezespoječné spojení)"],
	])("vyhledá podle dotazu %s prostředek %s", (query, expected) => {
		expect(searchDevices(query).map((d) => d.name)).toContain(expected);
	});

	it("kombinuje hledání s vybraným filtrem", () => {
		expect(searchDevices("cekám ráno", "figures").map((d) => d.name)).toEqual(["Anafora"]);
		expect(searchDevices("cekám ráno", "tropes")).toEqual([]);
		expect(searchDevices("ohlušující", "tropes").map((d) => d.name)).toEqual([
			"Oxymóron (protimluv)",
		]);
		expect(searchDevices("ohlušující", "figures")).toEqual([]);
	});
});
