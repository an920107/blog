import { Environment } from '#lib/environment.ts';
import {
	mockLabels,
	type MockPostInfo,
	mockPosts,
	toPostInfo,
	toPostResponse,
} from '#lib/shared/framework/mock/mockPostFixtures.ts';

const jsonResponse = (body: unknown, status = 200): Response =>
	new Response(JSON.stringify(body), {
		status,
		headers: { 'Content-Type': 'application/json' },
	});

/**
 * Wraps a `fetch` implementation so every call that targets the backend API is answered with
 * fixture data instead. The wrapper is only wired up by `Container` when
 * `PUBLIC_USE_MOCK_API=true` and the app runs in dev mode.
 */
export function createMockFetch(realFetch: typeof fetch): typeof fetch {
	const apiBaseUrl = new URL(Environment.API_BASE_URL);
	const apiBasePath = apiBaseUrl.pathname.replace(/\/+$/, '');

	const mockFetch = async (
		input: Parameters<typeof fetch>[0],
		init?: Parameters<typeof fetch>[1]
	): Promise<Response> => {
		const rawUrl = input instanceof Request ? input.url : input.toString();
		const url = new URL(rawUrl, Environment.APP_BASE_URL);

		const isApiRequest =
			url.origin === apiBaseUrl.origin && url.pathname.startsWith(`${apiBasePath}/`);

		if (!isApiRequest) {
			return realFetch(input, init);
		}

		const method = (
			input instanceof Request ? input.method : (init?.method ?? 'GET')
		).toUpperCase();
		const path = url.pathname.slice(apiBasePath.length + 1);

		if (method !== 'GET') {
			return jsonResponse({ message: `The mock API does not handle ${method} /${path}` }, 501);
		}

		if (path === 'post') {
			return jsonResponse(listPosts(url.searchParams));
		}

		const relatedMatch = path.match(/^post\/([^/]+)\/related$/);
		if (relatedMatch) {
			const id = decodeURIComponent(relatedMatch[1]);
			const post = mockPosts.find(
				(candidate) => candidate.semantic_id === id || String(candidate.id) === id
			);
			if (!post) {
				return jsonResponse({ message: `Post ${id} not found` }, 404);
			}

			return jsonResponse(recommendRelatedPosts(post, url.searchParams));
		}

		if (path.startsWith('post/')) {
			const id = decodeURIComponent(path.slice('post/'.length));
			const post = mockPosts.find(
				(candidate) => candidate.semantic_id === id || String(candidate.id) === id
			);

			return post
				? jsonResponse(toPostResponse(post))
				: jsonResponse({ message: `Post ${id} not found` }, 404);
		}

		if (path === 'label') {
			return jsonResponse(mockLabels);
		}

		if (path === 'me') {
			// Same response a logged-out visitor gets, so the auth store resolves to null.
			return new Response(null, { status: 401 });
		}

		return jsonResponse({ message: `The mock API does not handle /${path}` }, 501);
	};

	return Object.assign(mockFetch, { preconnect: realFetch.preconnect });
}

function listPosts(searchParams: URLSearchParams): MockPostInfo[] {
	const publishedOnly = searchParams.get('is_published_only') === 'true';
	const labelIdParam = searchParams.get('label_id');
	const labelId = labelIdParam === null ? null : Number(labelIdParam);
	const keyword = searchParams.get('keyword')?.trim().toLowerCase();

	return mockPosts
		.filter((post) => (publishedOnly ? post.published_time !== null : true))
		.filter((post) => (labelId === null ? true : post.labels.some((label) => label.id === labelId)))
		.filter((post) => {
			if (!keyword) {
				return true;
			}

			return `${post.title} ${post.description}`.toLowerCase().includes(keyword);
		})
		.map((post) => toPostInfo(post));
}

function recommendRelatedPosts(
	sourcePost: (typeof mockPosts)[number],
	searchParams: URLSearchParams
) {
	const rawLimit = Number(searchParams.get('limit') ?? 3);
	const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(Math.trunc(rawLimit), 1), 10) : 3;
	const sourceLabelIds = new Set(sourcePost.labels.map((label) => label.id));

	return mockPosts
		.filter((candidate) => candidate.id !== sourcePost.id && candidate.published_time !== null)
		.map((candidate) => {
			const sharedLabels = candidate.labels.filter((label) => sourceLabelIds.has(label.id)).length;
			const publishedAt = Date.parse(candidate.published_time ?? '') || 0;
			return { candidate, sharedLabels, publishedAt };
		})
		.sort((a, b) => b.sharedLabels - a.sharedLabels || b.publishedAt - a.publishedAt)
		.slice(0, limit)
		.map(({ candidate }) => toPostResponse(candidate));
}
