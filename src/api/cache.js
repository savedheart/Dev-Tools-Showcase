export class RequestCache {
	constructor(ttl = 60_000) {
		this.ttl = ttl;
		this.entries = new Map();
		this.version = 0;
	}

	get(key) {
		const entry = this.entries.get(key);
		if (!entry) return undefined;

		if (entry.expiresAt <= Date.now()) {
			this.entries.delete(key);
			return undefined;
		}

		return entry.value;
	}

	set(key, value) {
		this.entries.set(key, {
			value,
			expiresAt: Date.now() + this.ttl,
		});
	}

	clear() {
		this.entries.clear();
		this.version += 1;
	}
}