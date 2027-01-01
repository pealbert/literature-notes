// Books use section titles as headings. Theory chapters use section IDs.
export function splitSections(markdown: string) {
	return markdown
		.replace(/\r/g, "")
		.split(/^## /m)
		.slice(1)
		.map((part) => {
			const newline = part.indexOf("\n");
			return { heading: part.slice(0, newline).trim(), text: part.slice(newline).trim() };
		});
}
