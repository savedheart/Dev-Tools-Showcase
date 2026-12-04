import axios from 'axios';

export class HttpClient {
	constructor(baseURL) {
		this.instance = axios.create({ baseURL, timeout: 8000 });
		this.instance.interceptors.response.use(
			response => response,
			error => {
				if (axios.isCancel(error)) return Promise.reject(error);

				let message = 'Network error. Check that the API is running.';
				if (error.response) {
					message = `Request failed (${error.response.status}).`;
				} else if (error.code === 'ECONNABORTED') {
					message = 'The request timed out.';
				}

				return Promise.reject(new Error(message, { cause: error }));
			},
		);
	}

	get(path, config) {
		return this.instance.get(path, config);
	}

	post(path, data) {
		return this.instance.post(path, data);
	}

	patch(path, data) {
		return this.instance.patch(path, data);
	}
}

export const http = new HttpClient(
	import.meta.env.VITE_API_URL || 'http://localhost:3001',
);