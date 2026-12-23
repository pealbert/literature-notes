import { ArrowUpRight, CircleHelp, Play } from "lucide-react";
import { useState } from "react";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { authorVideos, overviews } from "@/constants/reader";
import { recordings } from "@/constants/recordings";
import type { BookVideosProps, VideoProps } from "@/types";

function focusPlayer(player: HTMLIFrameElement | null) {
	player?.focus({ preventScroll: true });
}

function SubtitleHelp() {
	const [open, setOpen] = useState(false);
	const instructions =
		"V přehrávači zvol Nastavení → Titulky → Automatický překlad → Čeština. Pokud překlad nevidíš, otevři video na YouTube.";

	return (
		<Tooltip open={open} onOpenChange={setOpen}>
			<TooltipTrigger
				className="subtitle-help"
				aria-description={instructions}
				closeOnClick={false}
				onClick={() => setOpen(!open)}
			>
				EN · Automatické titulky CZ
				<CircleHelp size={14} aria-hidden="true" />
			</TooltipTrigger>
			<TooltipContent className="max-w-64 leading-relaxed">{instructions}</TooltipContent>
		</Tooltip>
	);
}

function Video({ label: defaultLabel, subject, video }: VideoProps) {
	const [playing, setPlaying] = useState(false);
	const label = video?.label ?? defaultLabel;
	const title = label + " · " + subject;
	const playLabel =
		label === "Rozbor díla"
			? "Přehrát rozbor díla "
			: "Přehrát video " + label.toLowerCase() + " · ";

	return (
		<div className="book-video">
			<h3>{label}</h3>
			{!video ? (
				<p>Video zatím není k dispozici.</p>
			) : (
				<>
					{playing ? (
						<iframe
							ref={focusPlayer}
							title={title}
							src={"https://www.youtube-nocookie.com/embed/" + video.id + "?autoplay=1"}
							allow="autoplay; encrypted-media; picture-in-picture"
							referrerPolicy="strict-origin-when-cross-origin"
							allowFullScreen
						/>
					) : (
						<button
							className="video-preview"
							type="button"
							aria-label={playLabel + subject}
							onClick={() => setPlaying(true)}
						>
							<img
								src={"https://i.ytimg.com/vi/" + video.id + "/mqdefault.jpg"}
								loading="lazy"
								alt=""
							/>
							<Play size={44} fill="currentColor" aria-hidden="true" />
						</button>
					)}
					<div className="video-meta">
						<span>{video.channel}</span>
						<span>
							<span className="sr-only">Délka videa </span>
							{video.duration}
						</span>
					</div>
					{video.englishWithAutoTranslation && <SubtitleHelp />}
					<a
						href={"https://www.youtube.com/watch?v=" + video.id}
						target="_blank"
						rel="noreferrer"
						aria-label={title + " na YouTube"}
						aria-description="Otevře se na nové kartě."
					>
						{subject} na YouTube <ArrowUpRight size={16} aria-hidden="true" />
					</a>
				</>
			)}
		</div>
	);
}

export function BookVideos({ book }: BookVideosProps) {
	const extra = recordings[book.id];

	return (
		<div className="book-videos">
			<Video label="Rozbor díla" subject={book.title} video={overviews[book.id].video} />
			<Video label="O autorovi" subject={book.author} video={authorVideos[book.author]} />
			{extra?.length ? (
				<div className="book-recordings">
					{extra.map(({ id, kind, channel, detail }) => (
						<a
							key={id}
							href={"https://www.youtube.com/watch?v=" + id}
							target="_blank"
							rel="noreferrer"
							aria-description="Otevře se na nové kartě."
						>
							<span>
								<strong>{kind}</strong>
								{detail && " · " + detail}
								<span className="sr-only"> · {book.title} na YouTube</span>
								<span className="block text-muted-foreground">{channel}</span>
							</span>
							<ArrowUpRight size={16} aria-hidden="true" />
						</a>
					))}
				</div>
			) : null}
		</div>
	);
}
