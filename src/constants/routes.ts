export const legacyPaths = new Map([
	["/cviceni", "/practice"],
	["/cviceni/test", "/practice/quiz"],
	["/cviceni/karty", "/practice/flashcards"],
	["/cviceni/los", "/practice/oral-exam"],
	["/tabulky", "/tables"],
	["/ulozene", "/saved"],
]);

// Keep the catalogue IDs stable for saved books and practice answers.
export const bookSlugs = new Map([
	["lakomec", "the-miser"],
	["romeo-a-julie", "romeo-and-juliet"],
	["hamlet", "hamlet"],
	["evzen-onegin", "eugene-onegin"],
	["revizor", "the-government-inspector"],
	["kytice", "a-bouquet"],
	["basne-a-epigramy", "poems-and-epigrams"],
	["maly-princ", "the-little-prince"],
	["farma-zvirat", "animal-farm"],
	["o-mysich-a-lidech", "of-mice-and-men"],
	["vyhodme-ho-z-kola-ven", "one-flew-over-the-cuckoos-nest"],
	["petr-a-lucie", "pierre-and-luce"],
	["klara-a-slunce", "klara-and-the-sun"],
	["na-zapadni-fronte-klid", "all-quiet-on-the-western-front"],
	["451-fahrenheita", "fahrenheit-451"],
	["rur", "rur"],
	["krysar", "the-pied-piper"],
	["smrt-krasnych-srncu", "the-death-of-beautiful-roebucks"],
	["modlitba-pro-katerinu-horovitzovou", "a-prayer-for-katerina-horovitzova"],
	["bila-nemoc", "the-white-disease"],
]);

export const sectionSlugs = new Map([
	["dilo-a-vydani", "publication"],
	["autor-a-jeho-tvorba", "author"],
	["literarni-zarazeni-a-vznik", "literary-context"],
	["obsah-a-casoprostor", "plot-and-setting"],
	["postavy-a-jejich-vztahy", "characters"],
	["kompozice-a-zpusob-podani", "structure-and-narration"],
	["jazyk-a-styl", "language-and-style"],
	["vyznam-a-ohlas", "significance-and-reception"],
	["k-ustni-zkousce", "oral-exam"],
	["prameny-a-overeni", "sources"],
]);
