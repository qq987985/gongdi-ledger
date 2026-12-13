function bookResourceUrl(path, source) {
	if (!source) return path;
	const query = new URLSearchParams({
		expectedBook: source.bookId,
		expectedUser: source.userId
	});
	return `${path}${path.includes("?") ? "&" : "?"}${query}`;
}
function resourceMatchesBook(url, userId, bookId) {
	const book = url.searchParams.get("expectedBook");
	const user = url.searchParams.get("expectedUser");
	if (book === null && user === null) return true;
	return book === bookId && user === userId;
}
export { resourceMatchesBook as n, bookResourceUrl as t };
