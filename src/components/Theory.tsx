import { ArrowRight, BookOpen, History, MessagesSquare, WholeWord } from "lucide-react";
import { Fragment, use } from "react";

import { Body, ReadingLayout } from "@/components/ReadingLayout";
import { chapters, theoryUrl } from "@/constants/theory";
import { loadTheory } from "@/lib/theory";
import type { TheoryProps } from "@/types";

const icons = [WholeWord, MessagesSquare, BookOpen, History];

export default function Theory({ chapter, section }: TheoryProps) {
	if (!chapter)
		return (
			<>
				<header className="page-heading">
					<h1>Teorie</h1>
					<p>Český jazyk a literatura k ústní maturitě</p>
				</header>
				<div className="theory-grid">
					{chapters.map((item, index) => {
						const Icon = icons[index];
						return (
							<article key={item.id}>
								<h2>
									<a href={theoryUrl(item)}>
										<Icon aria-hidden="true" size={22} />
										{item.title}
										<ArrowRight aria-hidden="true" size={18} />
									</a>
								</h2>
								<p>{item.description}</p>
								<ul>
									{Object.entries(item.sections)
										.slice(0, 3)
										.map(([id, title]) => (
											<li key={id}>
												<a href={theoryUrl(item, id)}>{title}</a>
											</li>
										))}
								</ul>
							</article>
						);
					})}
				</div>
			</>
		);
	const sections = use(loadTheory(chapter));
	return (
		<ReadingLayout
			theory
			basePath={theoryUrl(chapter)}
			title={chapter.title}
			sections={sections}
			section={section}
			intro={
				<>
					<header className="reader-title">
						<h1>{chapter.title}</h1>
					</header>
					<p className="lead">{chapter.description}</p>
				</>
			}
		>
			{sections.map((s) => (
				<Fragment key={s.id}>
					<h2 id={s.id} tabIndex={-1}>
						{s.title}
					</h2>
					<Body text={s.text} sectionId={s.id} />
				</Fragment>
			))}
		</ReadingLayout>
	);
}
