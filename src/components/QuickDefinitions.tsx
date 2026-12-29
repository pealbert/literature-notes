import { AlignLeft, BookOpen, ChevronDown, Repeat2, Sparkles } from "lucide-react";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { QuickDefinitionsProps } from "@/types";

export default function QuickDefinitions({ defaultOpen }: QuickDefinitionsProps) {
	return (
		<Collapsible className="mb-6" defaultOpen={defaultOpen}>
			<h2>
				<CollapsibleTrigger className="group flex items-center gap-2 rounded-md hover:text-primary">
					Rychlé definice
					<ChevronDown size={18} aria-hidden="true" className="group-aria-expanded:rotate-180" />
				</CollapsibleTrigger>
			</h2>
			<CollapsibleContent>
				<dl className="quick-definitions">
					<div>
						<dt>
							<BookOpen size={17} aria-hidden="true" />
							Literární druhy
						</dt>
						<dd>
							<strong>Epika</strong> vypráví příběh, <strong>lyrika</strong> vyjadřuje pocity a{" "}
							<strong>drama</strong> předvádí děj řečí a jednáním postav. Lyricko-epická díla
							spojují příběh s prožitky a náladami.
						</dd>
					</div>
					<div>
						<dt>
							<AlignLeft size={17} aria-hidden="true" />
							Výrazové formy
						</dt>
						<dd>
							<strong>Próza</strong> se člení na věty a odstavce, <strong>poezie</strong> obvykle na
							verše a sloky. <em>Hamlet</em> je tragédie převážně ve verších, <em>Bílá nemoc</em> je
							tragédie v próze.
						</dd>
					</div>
					<div>
						<dt>
							<Sparkles size={17} aria-hidden="true" />
							Tropy
						</dt>
						<dd>
							Vytvářejí obrazná pojmenování. V metafoře <em>moře lidí</em> vystihuje slovo{" "}
							<strong>moře</strong> velikost davu.
						</dd>
					</div>
					<div>
						<dt>
							<Repeat2 size={17} aria-hidden="true" />
							Figury
						</dt>
						<dd>
							Pracují se zvukem a stavbou výpovědi. Anafora opakuje stejný začátek vět, třeba{" "}
							<em>
								„<strong>Čekám</strong> ráno. <strong>Čekám</strong> večer.“
							</em>
						</dd>
					</div>
				</dl>
				<a
					className="text-sm font-semibold text-primary hover:underline"
					href="/theory/literary-theory"
				>
					Přejít na literární teorii →
				</a>
			</CollapsibleContent>
		</Collapsible>
	);
}
