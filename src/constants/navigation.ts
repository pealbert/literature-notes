import { Bookmark, Layers, LibraryBig, Table2 } from "lucide-react";

import type { NavigationItem } from "@/types";

export const siteTitle = "Maturitní knihovna";
export const notFoundTitle = "Stránka nenalezena";

export const nav = [
	{ id: "", name: "Knihovna", Icon: LibraryBig },
	{ id: "practice", name: "Procvičování", Icon: Layers },
	{ id: "tables", name: "Tabulky", Icon: Table2 },
	{ id: "saved", name: "K zopakování", Icon: Bookmark },
] as const satisfies readonly NavigationItem[];
