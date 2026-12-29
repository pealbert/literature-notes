import { Layers, ListChecks } from "lucide-react";

import type { PracticeMode, TopicOption } from "@/types";

export const modes = [
	{ id: "quiz", label: "Rychlý test", icon: ListChecks },
	{ id: "flashcards", label: "Kartičky", icon: Layers },
] as const satisfies readonly PracticeMode[];

export const theoryTopics = [
	{ id: "lexicology", label: "Lexikologie" },
	{ id: "stylistics", label: "Stylistika" },
	{ id: "literary-theory", label: "Literární teorie" },
	{ id: "literary-history", label: "Literární historie" },
] as const;

export const topics = [
	{ id: "all", label: "Vše" },
	{ id: "books", label: "Knihy" },
	{ id: "genres", label: "Žánry" },
	{ id: "tropes", label: "Tropy" },
	{ id: "figures", label: "Figury" },
	{ id: "definitions", label: "Definice" },
	{ id: "theory", label: "Teorie" },
] as const satisfies readonly TopicOption[];

export const singleTopics = topics.map(({ id }) => id).filter((id) => id !== "all");
export const quizLengths = [5, 10, 15, 20, "all"] as const;
