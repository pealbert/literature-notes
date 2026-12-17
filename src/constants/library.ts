import {
	Compass,
	Feather,
	Flower2,
	Layers,
	Leaf,
	ListChecks,
	MoonStar,
	Sun,
	Table2,
	Theater,
	Waves,
} from "lucide-react";

import type { CoverStyle, LibraryAction } from "@/types";

export const coverStyles = [
	{ Icon: Theater, color: "ochre" },
	{ Icon: Flower2, color: "rose" },
	{ Icon: Feather, color: "indigo" },
	{ Icon: Leaf, color: "leaf" },
	{ Icon: Compass, color: "sienna" },
	{ Icon: MoonStar, color: "teal" },
	{ Icon: Waves, color: "ink" },
	{ Icon: Sun, color: "sand" },
] as const satisfies readonly CoverStyle[];

export const actions = [
	{
		href: "/practice/quiz",
		title: "Rychlý test",
		text: "Otázky s výběrem A–D",
		Icon: ListChecks,
		color: "teal",
	},
	{
		href: "/practice/flashcards",
		title: "Kartičky",
		text: "Pojmy, ukázky a odpovědi",
		Icon: Layers,
		color: "purple",
	},
	{
		href: "/tables",
		title: "Rychlé tabulky",
		text: "Žánry, tropy a figury, díla a autoři",
		Icon: Table2,
		color: "amber",
	},
] as const satisfies readonly LibraryAction[];
