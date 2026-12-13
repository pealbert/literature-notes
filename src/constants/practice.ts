import { Layers, ListChecks, Mic } from "lucide-react";

import type { PracticeMode } from "@/types";

export const modes = [
	{ id: "test", label: "Rychlý test", icon: ListChecks },
	{ id: "karty", label: "Kartičky", icon: Layers },
	{ id: "los", label: "Ústní zkouška", icon: Mic },
] as const satisfies readonly PracticeMode[];
