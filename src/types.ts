import type { Button as ButtonPrimitive } from "@base-ui/react/button";
import type { VariantProps } from "class-variance-authority";
import type { LucideIcon } from "lucide-react";

import type { buttonVariants } from "@/constants/button";

interface BookEdition {
	firstPublicationOrPerformance: string;
}

interface BookClassification {
	literaryType: string;
	genre: string;
}

interface OralExam {
	quote: string;
	quotePdfPage: number;
	question: string;
}

export interface BookRecord {
	id: string;
	title: string;
	author: string;
	category: string;
	summary: string;
	authorBiography: string;
	edition: BookEdition;
	classification: BookClassification;
	oralExam: OralExam;
}

interface BookSection {
	id: string;
	title: string;
	text: string;
}

export interface Book extends BookRecord {
	sections: BookSection[];
}

export type Mode = "quiz" | "flashcards" | "oral-exam";

export interface PracticeMode {
	id: Mode;
	label: string;
	icon: LucideIcon;
}

export interface NavigationItem {
	id: string;
	name: string;
	Icon: LucideIcon;
}

export interface CoverStyle {
	color: string;
	Icon: LucideIcon;
}

export interface LibraryAction {
	href: string;
	title: string;
	text: string;
	Icon: LucideIcon;
	color: string;
}

export interface QuestionFormat {
	prompt: (book: Book) => string;
	answer: (book: Book) => string;
	detail?: (book: Book) => string;
}

export interface QuizQuestion {
	prompt: string;
	detail: string;
	correct: string;
	options: string[];
}

export interface NotFoundProps {
	path?: string;
}

export interface PracticeProps {
	mode: Mode;
	marks: readonly string[];
}

export interface SessionProps {
	mode: Mode;
	pool: readonly Book[];
}

export interface CoverProps {
	b: Book;
}

export interface LibraryProps {
	marks: readonly string[];
	toggle: (id: string) => void;
	saved: boolean;
}

export interface BodyProps {
	text: string;
	sectionId: string;
}

export interface SearchStatusProps {
	label: string;
	count: number;
}

export interface ReaderProps {
	book: Book;
	section?: string;
	marked: boolean;
	toggle: () => void;
}

export interface ButtonProps extends ButtonPrimitive.Props, VariantProps<typeof buttonVariants> {}
