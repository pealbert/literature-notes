import { Bookmark, Layers, LibraryBig, Table2 } from "lucide-react";

import type { NavigationItem } from "@/types";

export const siteTitle = "Maturitní knihovna";

export const nav = [
	{ id: "", name: "Knihovna", Icon: LibraryBig },
	{ id: "cviceni", name: "Procvičování", Icon: Layers },
	{ id: "tabulky", name: "Tabulky", Icon: Table2 },
	{ id: "ulozene", name: "K zopakování", Icon: Bookmark },
] as const satisfies readonly NavigationItem[];
