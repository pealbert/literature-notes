import type { StorageKey } from "@/types";

export function readPref(key: StorageKey) {
	try {
		return localStorage.getItem(key);
	} catch {
		return null;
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
