import { describe, expect, it } from "vite-plus/test";

import { menuProgress, snapMenuOpen } from "@/lib/menu-swipe";
import type { MenuDrag } from "@/types";

function drag(wasOpen: boolean, velocity = 0): MenuDrag {
	const start = { identifier: 1, clientX: wasOpen ? 80 : 380, clientY: 150 };
	return { start, wasOpen, width: 320, lastX: start.clientX, lastTime: 500, velocity };
}

describe("tažení mobilního menu", () => {
	it("sleduje prst v obou směrech a nepřetáhne okraje", () => {
		expect(menuProgress(drag(false), 300)).toBe(0.25);
		expect(menuProgress(drag(true), 160)).toBe(0.75);
		expect(menuProgress(drag(false), 0)).toBe(1);
		expect(menuProgress(drag(true), 420)).toBe(0);
	});

	it("při pomalém pohybu rozhoduje polovina skutečné šířky menu", () => {
		const narrow = { ...drag(false), width: 260 };
		expect(snapMenuOpen(narrow, 251, 510)).toBe(false);
		expect(snapMenuOpen(narrow, 249, 510)).toBe(true);
		expect(snapMenuOpen(drag(true), 239, 510)).toBe(true);
		expect(snapMenuOpen(drag(true), 241, 510)).toBe(false);
	});

	it("rychlé gesto dokončí i před polovinou, krátký pohyb ignoruje", () => {
		expect(snapMenuOpen(drag(false, 0.6), 300, 520)).toBe(true);
		expect(snapMenuOpen(drag(true, -0.6), 160, 520)).toBe(false);
		expect(snapMenuOpen(drag(false, 0.6), 360, 520)).toBe(false);
	});

	it("zohlední změnu směru a po zastavení už nepoužije starou rychlost", () => {
		const reversed = drag(false, -0.6);
		expect(snapMenuOpen(reversed, 180, 520)).toBe(false);
		expect(snapMenuOpen(reversed, 180, 700)).toBe(true);
	});
});
