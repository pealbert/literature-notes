import { ArrowUpRight } from "lucide-react";
import { useState } from "react";

import {
	Command,
	CommandDialog,
	CommandInput,
	CommandList,
	CommandGroup,
	CommandItem,
	CommandEmpty,
} from "@/components/ui/command";
import { searchResults } from "@/lib/search";
import type { GlobalSearchProps } from "@/types";

export default function GlobalSearch({ onClose, onNavigate }: GlobalSearchProps) {
	const [query, setQuery] = useState("");
	const results = searchResults(query);

	return (
		<CommandDialog
			open
			onOpenChange={(open) => {
				if (!open) onClose();
			}}
		>
			<Command label="Hledat na webu" shouldFilter={false} loop>
				<CommandInput value={query} onValueChange={setQuery} placeholder="Hledat na webu…" />
				<CommandList label="Výsledky hledání">
					<CommandEmpty>Žádný výsledek.</CommandEmpty>
					{results.map(({ id, label, items }) => (
						<CommandGroup key={id} value={id} heading={label}>
							{items.map(({ name, detail, href }) => (
								<CommandItem key={href} value={href} onSelect={() => onNavigate(href)}>
									<span>{name}</span>
									{detail && <small>{detail}</small>}
									<ArrowUpRight size={15} />
								</CommandItem>
							))}
						</CommandGroup>
					))}
				</CommandList>
			</Command>
		</CommandDialog>
	);
}
