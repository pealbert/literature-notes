import type { StorageKey } from "@/types";

export function readPref(key: StorageKey) {
	try {
		return localStorage.getItem(key);
	} catch {
		return null;
	}
}

export function readIdList(key: StorageKey): string[] {
	const raw = readPref(key);
	if (!raw) return [];
	try {
		const ids: unknown = JSON.parse(raw);
		return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : [];
	} catch {
		// Ignore corrupted lists without overwriting the stored value.
		return [];
	}
}

export function savePref(key: StorageKey, value: string) {
	try {
		localStorage.setItem(key, value);
		return true;
	} catch {
		return false;
	}
}
