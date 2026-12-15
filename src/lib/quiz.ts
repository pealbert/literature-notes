import { answers } from "@/constants/answers";
import { devices } from "@/constants/devices";
import { genres } from "@/constants/genres";
import { quizLengths, singleTopics } from "@/constants/practice";
import { overlappingTerms, questionFormats } from "@/constants/quiz";
import { books, shuffle } from "@/lib/books";
import type {
	Book,
	Flashcard,
	PracticeTopic,
	QuizLength,
	QuizQuestion,
	SingleTopic,
	StudyCard,
} from "@/types";

function topicCards(pool: readonly Book[], topic: SingleTopic): Flashcard[] {
	if (topic === "books") {
		return pool.map((book) => ({
			book,
			prompt: book.title,
			detail: book.author,
			correct: answers[book.id],
		}));
	}

	if (topic === "genres") {
		return genres.map((genre) => ({
			prompt: "Který žánr nejlépe odpovídá popisu?",
			detail: genre.clue,
			correct: genre.name,
			explanation:
				genre.features +
				(genre.examples.length ? " Příklad ze školní četby: " + genre.examples[0] + "." : ""),
		}));
	}

	const tropes = topic === "tropes";

	return devices
		.filter((device) => (device.group === "trope") === tropes)
		.map((device) => ({
			prompt: tropes ? "Který trop poznáš v ukázce?" : "Kterou figuru poznáš v ukázce?",
			detail: device.example,
			correct: device.name,
			explanation: device.description + " " + device.effect,
		}));
}

export function flashcards(pool: readonly Book[], topic: PracticeTopic): Flashcard[] {
	const selected = topic === "all" ? singleTopics : [topic];

	return shuffle(selected.flatMap((id) => topicCards(pool, id)));
}

function theoryOptions(card: StudyCard, cards: readonly StudyCard[]) {
	const term = card.correct.split(" (")[0];
	const excluded = new Set(overlappingTerms.filter((group) => group.includes(term)).flat());
	const alternatives = cards
		.map((other) => other.correct)
		.filter((name) => name !== card.correct && !excluded.has(name.split(" (")[0]));

	return shuffle([card.correct, ...shuffle(alternatives).slice(0, 3)]);
}

function topicQuestions(pool: readonly Book[], topic: SingleTopic, count?: number): QuizQuestion[] {
	if (topic !== "books") {
		const cards = topicCards(pool, topic);

		return shuffle(cards)
			.slice(0, count)
			.map((card) => ({
				...card,
				options: theoryOptions(card, cards),
			}));
	}

	const order = shuffle(questionFormats);

	return shuffle(pool)
		.slice(0, count)
		.map((book, i) => {
			const format = order[i % order.length],
				correct = format.answer(book);
			const other = [...new Set(books.map(format.answer))].filter((v) => v !== correct);

			return {
				prompt: format.prompt(book),
				detail: format.detail?.(book) ?? "",
				correct,
				options: shuffle([correct, ...shuffle(other).slice(0, 3)]),
			};
		});
}

export function questions(
	pool: readonly Book[],
	topic: PracticeTopic = "books",
	length: QuizLength = quizLengths[0],
): QuizQuestion[] {
	const limit = length === "all" ? undefined : length;
	if (topic !== "all") return topicQuestions(pool, topic, limit);

	const groups = shuffle(singleTopics).map((id) => topicQuestions(pool, id, limit));
	if (length === "all") return shuffle(groups.flat());

	// Střídáme témata, dokud nenaplníme test. Vyčerpané skupiny přeskočíme.
	const mixed: QuizQuestion[] = [];

	for (let i = 0; i < length && mixed.length < length; i++) {
		for (const group of groups) {
			if (group[i]) mixed.push(group[i]);
		}
	}

	return shuffle(mixed.slice(0, length));
}
