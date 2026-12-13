import { Layers, ListChecks, Mic } from "lucide-react";

import type { PracticeMode } from "@/types";

export const modes = [
	{ id: "quiz", label: "Rychlý test", icon: ListChecks },
	{ id: "flashcards", label: "Kartičky", icon: Layers },
	{ id: "oral-exam", label: "Ústní zkouška", icon: Mic },
] as const satisfies readonly PracticeMode[];
