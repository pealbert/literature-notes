import { useState } from "react";

import { readPref, savePref } from "@/lib/storage";
import type { BookNoteProps, StorageKey } from "@/types";

export function BookNote({ book }: BookNoteProps) {
	const key: StorageKey = `cetba.note.${book.id}`;
	const [note, setNote] = useState(() => readPref(key) ?? "");
	const [saved, setSaved] = useState<boolean>();
	return (
		<details>
			<summary>Moje vydání a poznámky</summary>
			<p id="note-help">
				Z tiráže si opiš místo, nakladatele, rok a pořadí vydání, překladatele a počet stran. Pro
				referát si poznamenej citát se stránkou a vysvětli, proč tě zaujal.
			</p>
			<label className="font-semibold" htmlFor="book-note">
				Poznámky k dílu {book.title}
			</label>
			<textarea
				className="mt-2 w-full rounded-md border border-border bg-background p-3"
				id="book-note"
				rows={5}
				aria-describedby="note-help note-status"
				value={note}
				onChange={(event) => {
					const value = event.currentTarget.value;
					setNote(value);
					setSaved(savePref(key, value));
				}}
			/>
			<p id="note-status" role="status" className="text-sm text-muted-foreground">
				{saved === false
					? "Změny se nepodařilo uložit. Před odchodem si poznámky zkopíruj."
					: saved
						? "Uloženo v tomto prohlížeči."
						: "Poznámky se ukládají jen v tomto prohlížeči."}
			</p>
		</details>
	);
}
