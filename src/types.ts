import type { Button as ButtonPrimitive } from "@base-ui/react/button";
import type { Dialog } from "@base-ui/react/dialog";
import type { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import type { VariantProps } from "class-variance-authority";
import type { LucideIcon } from "lucide-react";

import type { buttonVariants } from "@/constants/button";
import type { deviceFilters, deviceGroups } from "@/constants/devices";
import type { genreFilters, genreGroups } from "@/constants/genres";
import type { quizLengths, theoryTopics } from "@/constants/practice";
import type { storageKeys } from "@/constants/storage";
import type { tableViews } from "@/constants/tables";
import type { matchRoute } from "@/lib/routes";

export type StorageKey = (typeof storageKeys)[keyof typeof storageKeys] | `cetba.note.${string}`;

interface BookEdition {
	firstPublicationOrPerformance: string;
}

interface BookClassification {
	literaryType: string;
	form: string;
	genre: string;
}

interface OralExam {
	question: string;
}

export interface BookRecord {
	id: string;
	title: string;
	author: string;
	category: string;
	summary: string;
	edition: BookEdition;
	classification: BookClassification;
	oralExam: OralExam;
}

export interface BookSection {
	id: string;
	title: string;
	text: string;
}

export interface Book extends BookRecord {
	sections: Pick<BookSection, "id">[];
}

export type TableView = (typeof tableViews)[number];

export type TableCells<View extends TableView> = Record<keyof View["columns"], React.ReactNode>;

export type TableLayout = "list" | "table";

export interface TableEntry {
	name: string;
	initials?: string;
	byline?: string;
	pronunciation?: string;
	href?: string;
	category?: string;
	summary: React.ReactNode;
	detailLabel: string;
	detail: React.ReactNode;
	cells: Record<string, React.ReactNode>;
}

export interface TableGridProps {
	view: TableView;
	rows: readonly TableEntry[];
	captionId: string;
}

export interface TableCardProps {
	entry: TableEntry;
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export type GenreFilter = (typeof genreFilters)[number];

export interface Genre {
	name: string;
	clue: string;
	literaryType: keyof typeof genreGroups;
	features: string;
	examples: readonly [string, ...string[]];
}

export type DeviceFilter = (typeof deviceFilters)[number]["id"];

export interface TableFilters {
	genre: GenreFilter;
	device: DeviceFilter;
}

export interface QuickDefinitionsProps {
	mobile?: boolean;
}

export interface LiteraryDevice {
	name: string;
	group: keyof typeof deviceGroups;
	description: string;
	example: string;
	effect: string;
}

export type Mode = "quiz" | "flashcards";

export type TheoryTopic = (typeof theoryTopics)[number]["id"];
export type TheoryExercise = [
	key: string,
	section: string,
	detail: string,
	correct: string,
	explanation: string,
];
export type PracticeTopic =
	| "all"
	| "books"
	| "genres"
	| "tropes"
	| "figures"
	| "definitions"
	| "theory"
	| TheoryTopic;
export type SingleTopic = Exclude<PracticeTopic, "all">;
export type QuizLength = (typeof quizLengths)[number];

export interface TopicOption {
	id: PracticeTopic;
	label: string;
}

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

export interface MobileMenuProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	children: React.ReactNode;
}

export interface SheetContentProps extends Dialog.Popup.Props {
	closeLabel?: string;
	backdropRef?: React.Ref<HTMLDivElement>;
}

export interface MenuDrag {
	start: Pick<Touch, "clientX" | "clientY" | "identifier">;
	wasOpen: boolean;
	width: number;
	lastX: number;
	lastTime: number;
	velocity: number;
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

export interface StudyCard {
	prompt: string;
	detail: string;
	correct: string;
	explanation?: string;
	theory?: { href: string; choices: readonly string[] };
	definitionGroup?: "basics" | "genres" | "tropes" | "figures";
}

export interface Flashcard extends StudyCard {
	id: string;
	book?: Book;
}

export interface FlashcardStars {
	ids: ReadonlySet<string>;
	toggle: (id: string) => void;
}

export interface FlashcardStageProps {
	card: Flashcard;
	flipped: boolean;
	starred: boolean;
	onFlip: () => void;
	onToggleStar: () => void;
	onSwipe?: (direction: -1 | 1) => void;
	ref?: React.Ref<HTMLButtonElement>;
}

export interface QuizQuestion extends StudyCard {
	options: string[];
}

export interface NotFoundProps {
	path?: string;
}

export interface PageSkeletonProps {
	match: ReturnType<typeof matchRoute>;
}

export type LeaveQuiz = (proceed: () => void) => void;

export interface PendingQuizAction {
	action: () => void;
	leaving?: boolean;
}

export interface PracticeProps {
	bookId?: string | null;
	mode: Mode;
	marks: readonly string[];
	stars: FlashcardStars;
	leaveQuiz: React.RefObject<LeaveQuiz | null>;
}

export interface BookmarkNotice {
	id: string;
	title: string;
	added: boolean;
	undo: () => void;
}

export interface BookmarkToasterProps {
	notice: BookmarkNotice;
	dark: boolean;
}

export interface GlobalSearchProps {
	onClose: () => void;
	onNavigate: (href: string) => void;
}

export interface TablesProps {
	search: string;
	mobile: boolean;
}

export interface StudySessionProps {
	topic: PracticeTopic;
	pool: readonly Book[];
}

export interface FlashcardsProps extends StudySessionProps {
	stars: FlashcardStars;
}

export interface QuizSessionProps extends StudySessionProps {
	quizLength: QuizLength;
	onProgress: (started: boolean) => void;
	onRestart: (action: () => void) => void;
}

export interface CoverProps {
	b: Book;
}

export interface LibraryProps {
	marks: readonly string[];
	toggle: (id: string) => void;
	saved: boolean;
	stars: FlashcardStars;
}

export interface DailyReviewProps {
	marks: readonly string[];
	starred: ReadonlySet<string>;
}

export interface ReviewSet {
	key: string;
	cards: Flashcard[];
	sample: boolean;
}

export interface ReviewSessionProps {
	review: ReviewSet;
	refreshIn: string;
}

export interface BodyProps {
	text: string;
	sectionId: string;
}

export interface SearchStatusProps {
	label: string;
	count: number;
}

export interface MarkedExampleProps {
	text: string;
}

export type VideoLabel = "Rozbor díla" | "O díle a autorovi" | "O autorovi";

export interface StudyVideo {
	id: string;
	channel: string;
	duration: string;
	label?: VideoLabel;
	englishWithAutoTranslation?: boolean;
}

export interface Recording {
	id: string;
	kind: "Audiokniha" | "Divadelní představení" | "Film" | "Opera";
	channel: string;
	detail?: string;
}

export interface BookOverview {
	literature: "Česká literatura" | "Světová literatura";
	period: string;
	genre: string;
	year: string;
	dateLabel?: string;
	video?: StudyVideo;
}

export interface BookNoteProps {
	book: Book;
}
export interface BookVideosProps {
	book: Book;
}

export interface VideoProps {
	label: VideoLabel;
	subject: string;
	video?: StudyVideo;
}

export interface ReadingLayoutProps {
	sections: BookSection[];
	section?: string;
	detail?: number;
	title: string;
	basePath: string;
	intro: React.ReactNode;
	children: React.ReactNode;
	theory?: boolean;
}

export interface TheoryChapter {
	id: string;
	title: string;
	description: string;
	sections: Record<string, string>;
}

export interface SearchGroup {
	id: string;
	label: string;
	items: { name: string; detail: string; href: string; aliases?: string[] }[];
}

export interface TheoryProps {
	mobile?: boolean;
	chapter?: TheoryChapter;
	section?: string;
}

export interface ReaderProps {
	book: Book;
	section?: string;
	detail?: number;
	marked: boolean;
	toggle: () => void;
}

export interface ButtonProps extends ButtonPrimitive.Props, VariantProps<typeof buttonVariants> {}

export interface TableProps extends React.ComponentProps<"table"> {
	containerClassName?: string;
}

export interface TooltipContentProps
	extends
		TooltipPrimitive.Popup.Props,
		Pick<TooltipPrimitive.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset"> {}
