import { writeFile } from 'node:fs/promises';

const categories = [
	{ id: 1, name: 'Formatters' },
	{ id: 2, name: 'Generators' },
	{ id: 3, name: 'Encoders' },
	{ id: 4, name: 'Utilities' },
];

// The first six IDs correspond to the tools in the original project.
const entries = [
	[1, 'JSON Formatter', 'Indent and validate JSON data.', `JSON.stringify(JSON.parse('{"ok":true}'), null, 2)`],
	[2, 'UUID Generator', 'Generate a random version 4 UUID.', 'crypto.randomUUID()'],
	[3, 'Base64 Encoder', 'Encode ASCII text as Base64.', "btoa('Hello')"],
	[4, 'Regex Tester', 'Find matches for a JavaScript regular expression.', "Array.from('A1 B2'.matchAll(/[A-Z]\\d/g))"],
	[4, 'Timestamp Converter', 'Convert Unix seconds to an ISO date.', 'new Date(1700000000 * 1000).toISOString()'],
	[2, 'Hash Generator', 'Compute a SHA-256 digest of text.', "await crypto.subtle.digest('SHA-256', new TextEncoder().encode('hello'))"],
	[1, 'JSON Minifier', 'Remove unnecessary whitespace from JSON.', `JSON.stringify(JSON.parse('{ "ok": true }'))`],
	[1, 'Number Formatter', 'Format a number with locale separators.', "new Intl.NumberFormat('en-US').format(1234567)"],
	[1, 'Date Formatter', 'Display a date in a readable UTC format.', "new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(0))"],
	[1, 'Currency Formatter', 'Display a value in US dollars.', "new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(42)"],
	[1, 'List Formatter', 'Join words as a natural-language list.', "new Intl.ListFormat('en').format(['red', 'green', 'blue'])"],
	[1, 'Whitespace Cleaner', 'Collapse repeated whitespace to one space.', "'one   two'.replace(/\\s+/g, ' ').trim()"],
	[1, 'Case Converter', 'Convert text to uppercase.', "'hello'.toUpperCase()"],
	[2, 'Random Bytes', 'Generate eight random bytes.', 'crypto.getRandomValues(new Uint8Array(8))'],
	[2, 'HEX Color Generator', 'Generate a random CSS hex color.', `'#' + Array.from(crypto.getRandomValues(new Uint8Array(3)), x => x.toString(16).padStart(2, '0')).join('')`],
	[2, 'Slug Generator', 'Create a URL slug from an English title.', "'Hello World!'.toLowerCase().match(/[a-z0-9]+/g).join('-')"],
	[2, 'Number Range Generator', 'Create an array of consecutive numbers.', 'Array.from({ length: 5 }, (_, index) => index + 1)'],
	[2, 'Query String Builder', 'Build an encoded URL query.', "new URLSearchParams({ q: 'web tools', page: 2 }).toString()"],
	[2, 'Repeating Text Generator', 'Repeat a string a specified number of times.', "'abc '.repeat(3).trim()"],
	[3, 'Base64 Decoder', 'Decode Base64 into ASCII text.', "atob('SGVsbG8=')"],
	[3, 'URL Component Encoder', 'Escape a value for a URL component.', "encodeURIComponent('web tools & API')"],
	[3, 'URL Component Decoder', 'Decode percent-escaped characters.', "decodeURIComponent('web%20tools')"],
	[3, 'UTF-8 Encoder', 'Convert a string to UTF-8 bytes.', "new TextEncoder().encode('Hello')"],
	[3, 'UTF-8 Decoder', 'Convert UTF-8 bytes back to a string.', 'new TextDecoder().decode(Uint8Array.of(72, 105))'],
	[3, 'Hex Encoder', 'Represent bytes as a hexadecimal string.', "Array.from([72, 105], x => x.toString(16).padStart(2, '0')).join('')"],
	[4, 'Word Counter', 'Count whitespace-separated words in a string.', "'one two three'.trim().split(/\\s+/).filter(Boolean).length"],
	[4, 'Line Counter', 'Count lines in a text sample.', "'first\\nsecond'.split(/\\r?\\n/).length"],
	[4, 'Array Deduplicator', 'Remove duplicate values from an array.', "Array.from(new Set(['a', 'b', 'a']))"],
	[4, 'JSON Key Inspector', 'List the keys of a JSON object.', `Object.keys(JSON.parse('{"name":"DevTools","active":true}'))`],
	[4, 'URL Parser', 'Extract the hostname from an absolute URL.', "new URL('https://example.com/tools?q=json').hostname"],
];

const tools = entries.map(([categoryId, title, description], index) => {
	const id = index + 1;
	return {
		id,
		categoryId,
		title,
		description,
		likes: (id * 7) % 41,
		difficulty: 1 + (id % 3),
		publishedAt: new Date(Date.UTC(2026, 0, id)).toISOString().slice(0, 10),
	};
});

const snippets = entries.map(([, , , code], index) => ({
	id: index + 1,
	toolId: index + 1,
	code,
}));

const db = { tools, categories, snippets, suggestions: [] };
await writeFile(
	new URL('../db.json', import.meta.url),
	`${JSON.stringify(db, null, 2)}\n`,
	{ flag: 'wx' },
);