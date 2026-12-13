function parseNum(v) {
	if (typeof v === "number") return Number.isFinite(v) ? v === 0 ? 0 : v : null;
	if (v == null) return null;
	let s = String(v).trim();
	if (!s) return null;
	s = s.replace(/[！-～]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 65248));
	let neg = false;
	const paren = s.match(/^\((.*)\)$/);
	if (paren) {
		neg = true;
		s = paren[1];
	}
	s = s.replace(/[,\s]/g, "").replace(/[¥￥$]/g, "").replace(/(元|天|个|次|人|月|年|日|项|台|套|小时|时|%|％)$/, "");
	if (!s) return null;
	const n = Number(s);
	if (!Number.isFinite(n)) return null;
	const r = neg ? -n : n;
	return r === 0 ? 0 : r;
}
function numOr(v, d = 0) {
	return parseNum(v) ?? d;
}
function numOrWarn(v, d, what) {
	const n = parseNum(v);
	if (n !== null) return n;
	if (!(v == null || typeof v === "string" && v.trim() === "")) console.warn(`[数值] ${what} 读不出数字，按 ${d} 处理：`, v);
	return d;
}
function parseNumber(v) {
	return numOr(v, 0);
}
function sumQuantity(values) {
	let total = 0n;
	let scale = 0;
	for (const value of values) {
		if (!Number.isFinite(value)) continue;
		const [coefficient, exponent = "0"] = String(value).split("e");
		const shift = (coefficient.split(".")[1]?.length || 0) - Number(exponent);
		const nextScale = Math.max(0, shift);
		let units = BigInt(coefficient.replace(".", "")) * 10n ** BigInt(Math.max(0, -shift));
		if (nextScale > scale) {
			total *= 10n ** BigInt(nextScale - scale);
			scale = nextScale;
		} else units *= 10n ** BigInt(scale - nextScale);
		total += units;
	}
	return total === 0n ? 0 : Number(`${total}e-${scale}`);
}
export { sumQuantity as a, parseNumber as i, numOrWarn as n, parseNum as r, numOr as t };
