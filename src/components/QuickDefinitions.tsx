import { AlignLeft, BookOpen, ChevronDown, Repeat2, Sparkles } from "lucide-react";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import type { QuickDefinitionsProps } from "@/types";

export default function QuickDefinitions({ mobile }: QuickDefinitionsProps) {
	const definitions = (
		<dl className="quick-definitions">
			<div>
				<dt>
					<BookOpen size={17} aria-hidden="true" />
					Literární druhy
				</dt>
				<dd>
					<strong>Epika</strong> vypráví příběh, <strong>lyrika</strong> vyjadřuje prožitky a{" "}
					<strong>drama</strong> předvádí děj řečí a jednáním postav. Lyricko-epická díla spojují
					příběh s pocity a náladami.
				</dd>
			</div>
			<div>
				<dt>
					<AlignLeft size={17} aria-hidden="true" />
					Výrazové formy
				</dt>
				<dd>
					<strong>Próza</strong> se člení na věty a odstavce, <strong>poezie</strong> obvykle na
					verše a sloky. <a href="/books/hamlet">Hamlet</a> je tragédie převážně ve verších,{" "}
					<a href="/books/bila-nemoc">Bílá nemoc</a> je tragédie v próze.
				</dd>
			</div>
			<div>
				<dt>
					<Sparkles size={17} aria-hidden="true" />
					Tropy
				</dt>
				<dd>
					Přenášejí význam slov. V <a href="/tables?view=devices&q=metafora">metafoře</a>{" "}
					<em>moře lidí</em> vystihuje slovo <strong>moře</strong> velikost davu.
				</dd>
			</div>
			<div>
				<dt>
					<Repeat2 size={17} aria-hidden="true" />
					Figury
				</dt>
				<dd>
					Pracují se zvukem nebo stavbou výpovědi.{" "}
					<a href="/tables?view=devices&q=anafora">Anafora</a> opakuje začátek vět, třeba{" "}
					<em>
						„<strong>Čekám</strong> ráno. <strong>Čekám</strong> večer.“
					</em>
				</dd>
			</div>
		</dl>
	);
	return (
		<aside aria-labelledby="quick-title" className="theory-definitions">
			{mobile ? (
				<Collapsible>
					<h2 id="quick-title">
						<CollapsibleTrigger>
							Rychlé definice
							<ChevronDown size={18} aria-hidden="true" />
						</CollapsibleTrigger>
					</h2>
					<CollapsibleContent>{definitions}</CollapsibleContent>
				</Collapsible>
			) : (
				<>
					<h2 id="quick-title">Rychlé definice</h2>
					{definitions}
				</>
			)}
		</aside>
	);
}
