export class RelatedPostsQueryDto {
	readonly limit?: number;

	constructor(params: { limit?: number }) {
		this.limit = params.limit;
	}

	toSearchParams(): URLSearchParams {
		const params = new URLSearchParams();
		if (this.limit !== undefined) {
			params.set('limit', this.limit.toString());
		}
		return params;
	}
}
