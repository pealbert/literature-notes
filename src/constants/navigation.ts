import { Bookmark, BookOpen, Layers, LibraryBig, Table2 } from "lucide-react";

import type { NavigationItem } from "@/types";

export const siteTitle = "Maturitní knihovna";
export const notFoundTitle = "Stránka nenalezena";
export const mobileHeaderQuery = "(max-width: 800px)";
export const menuSwipe = {
	edge: 32,
	startDistance: 8,
	horizontalRatio: 1.5,
	flickDistance: 50,
	flickSpeed: 0.3, // px/ms
	flickWindow: 100, // ms
} as const;

export const nav = [
	{ id: "", name: "Knihovna", Icon: LibraryBig },
	{ id: "theory", name: "Teorie", Icon: BookOpen },
	{ id: "practice", name: "Procvičování", Icon: Layers },
	{ id: "tables", name: "Tabulky", Icon: Table2 },
	{ id: "saved", name: "K zopakování", Icon: Bookmark },
] as const satisfies readonly NavigationItem[];
