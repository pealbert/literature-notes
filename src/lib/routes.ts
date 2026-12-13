import { bookSlugs, legacyPaths, sectionSlugs } from "@/constants/routes";

export function canonicalPath(path: string) {
	const legacyPath = path.replace(/\/$/, "");
	const redirect = legacyPaths.get(legacyPath);
	if (redirect) return redirect;

	const [, page, id, section] = legacyPath.split("/");
	if (page !== "kniha" || !id) return path;

	const book = bookSlugs.get(id) ?? id;
	return `/books/${book}` + (section ? "/" + (sectionSlugs.get(section) ?? section) : "");
}

// Update shared Czech URLs and older hash links without adding a history entry.
export function readRoute() {
	const { pathname, search, hash } = location;
	const hashPath = pathname === "/" && /^#\/(?:[a-z0-9-]+\/)*[a-z0-9-]*$/.test(hash);
	const path = canonicalPath(hashPath ? hash.slice(1) : pathname);

	if (hashPath || path !== pathname) {
		history.replaceState(history.state, "", path + search + (hashPath ? "" : hash));
	}

	return path;
}
