import type { QuestionFormat } from "@/types";

export const questionFormats: readonly QuestionFormat[] = [
	{ prompt: (b) => "Kdo je autorem díla " + b.title + "?", answer: (b) => b.author },
	{
		prompt: () => "Ke kterému dílu patří tato charakteristika?",
		answer: (b) => b.title,
		detail: (b) => b.summary,
	},
	{
		prompt: (b) => "Jaký literární druh uvádí rozbor díla " + b.title + "?",
		answer: (b) => b.classification.literaryType,
	},
	{
		prompt: (b) => "Do které části maturitního seznamu patří dílo " + b.title + "?",
		answer: (b) => b.category,
	},
];
