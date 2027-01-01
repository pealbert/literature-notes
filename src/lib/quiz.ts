import { answers } from "@/constants/answers";
import { devices } from "@/constants/devices";
import { genres } from "@/constants/genres";
import { quizLengths, singleTopics, theoryTopics } from "@/constants/practice";
import { basicDefinitions, overlappingTerms, questionFormats } from "@/constants/quiz";
import { theorySets } from "@/constants/theory-practice";
import { books, slug } from "@/lib/books";
import { shuffle } from "@/lib/shuffle";
import type {
	Book,
	Flashcard,
	PracticeTopic,
	QuizLength,
	QuizQuestion,
	SingleTopic,
	StudyCard,
} from "@/types";

// Parenthetical aliases appear on the card but never in its saved ID.
function primaryTerm(name: string) {
	return name.split(" (")[0];
}

function definitionCard(
	name: string,
	description: string,
	example: string,
	definitionGroup: NonNullable<StudyCard["definitionGroup"]>,
): Flashcard {
	const term = primaryTerm(name);

	return {
		id: "definitions/" + slug(term),
		prompt: "Co znamená tento pojem?",
		detail: term,
		correct: description,
		explanation: name + " – " + example.replaceAll("**", ""),
		definitionGroup,
	};
}

export function topicCards(pool: readonly Book[], topic: SingleTopic): Flashcard[] {
	if (topic === "books") {
		return pool.map((book) => ({
			id: "books/" + book.id,
			book,
			prompt: book.title,
			detail: book.author,
			correct: answers[book.id],
		}));
	}

	if (topic === "genres") {
		return genres.map((genre) => ({
			id: "genres/" + slug(primaryTerm(genre.name)),
			prompt: "Který žánr nebo útvar nejlépe odpovídá popisu?",
			detail: genre.clue,
			correct: genre.name,
			explanation: genre.features + " Příklad: " + genre.examples[0],
		}));
	}

	if (topic === "definitions") {
		return [
			...basicDefinitions.map(({ name, description, example }) =>
				definitionCard(name, description, example, "basics"),
			),
			...genres.map(({ name, features, examples }) =>
				definitionCard(name, features, examples[0], "genres"),
			),
			...devices.map(({ name, description, example, group }) =>
				definitionCard(name, description, example, group === "trope" ? "tropes" : "figures"),
			),
		];
	}

	if (topic === "theory") return theoryTopics.flatMap(({ id }) => topicCards(pool, id));
	if (topic !== "tropes" && topic !== "figures") {
		return theorySets[topic].flat().map(({ section, choices, ...card }) => ({
			...card,
			theory: { href: "/theory/" + topic + "/" + section, choices },
		}));
	}

	const tropes = topic === "tropes";

	return devices
		.filter((device) => (device.group === "trope") === tropes)
		.map((device) => ({
			id: topic + "/" + slug(primaryTerm(device.name)),
			prompt: tropes ? "Který tropus poznáš v ukázce?" : "Kterou figuru poznáš v ukázce?",
			detail: device.example,
			correct: device.name,
			explanation: device.description + " " + device.effect,
		}));
}

export function flashcardFront({ book, prompt, detail }: Flashcard) {
	const question = book?.oralExam.question ?? detail;

	return {
		caption: book ? prompt + " · " + detail : prompt,
		question,
		plainQuestion: question.replaceAll("**", ""),
	};
}

export function flashcards(pool: readonly Book[], topic: PracticeTopic): Flashcard[] {
	const selected = topic === "all" ? singleTopics : [topic];

	return shuffle(selected.flatMap((id) => topicCards(pool, id)));
}

let cardIndex: Map<string, Flashcard> | undefined;

export function cardsInSelectionOrder(ids: ReadonlySet<string>): Flashcard[] {
	if (!ids.size) return [];
	if (!cardIndex) {
		const cards = singleTopics.flatMap((topic) => topicCards(books, topic));
		cardIndex = new Map(cards.map((card) => [card.id, card]));
	}

	const result: Flashcard[] = [];
	for (const id of ids) {
		const card = cardIndex.get(id);
		if (!card) continue;
		// Callers can edit a returned card without changing future selections.
		result.push(card.theory ? { ...card, theory: { ...card.theory } } : { ...card });
	}
	return result;
}

export function savedFlashcards(ids: ReadonlySet<string>): Flashcard[] {
	return cardsInSelectionOrder(ids).reverse();
}

function shuffledOptions(correct: string, alternatives: readonly string[]) {
	return shuffle([correct, ...shuffle(alternatives).slice(0, 3)]);
}

function theoryTerm(card: StudyCard) {
	return card.definitionGroup ? card.detail : primaryTerm(card.correct);
}

function theoryOptions(card: StudyCard, cards: readonly StudyCard[]) {
	if (card.theory) {
		const alternatives = card.theory.choices.filter((choice) => choice !== card.correct);
		return shuffledOptions(card.correct, alternatives);
	}
	const term = theoryTerm(card);
	const excluded = new Set(overlappingTerms.filter((group) => group.includes(term)).flat());
	const alternatives = cards
		.filter(
			(other) =>
				other.definitionGroup === card.definitionGroup &&
				other.correct !== card.correct &&
				!excluded.has(theoryTerm(other)),
		)
		.map((other) => other.correct);

	return shuffledOptions(card.correct, alternatives);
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
			const format = order[i % order.length];
			const correct = format.answer(book);
			const other = [...new Set(books.map(format.answer))].filter((v) => v !== correct);

			return {
				prompt: format.prompt(book),
				detail: format.detail?.(book) ?? "",
				correct,
				options: shuffledOptions(correct, other),
			};
		});
}

export function questions(
	pool: readonly Book[],
	topic: PracticeTopic = "books",
	length: QuizLength = quizLengths[0],
): QuizQuestion[] {
	const limit = length === "all" ? undefined : length;
	if (topic !== "all" && topic !== "theory") return topicQuestions(pool, topic, limit);

	const selected: readonly SingleTopic[] =
		topic === "theory" ? theoryTopics.map(({ id }) => id) : singleTopics;
	const groups = shuffle(selected).map((id) => topicQuestions(pool, id, limit));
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
