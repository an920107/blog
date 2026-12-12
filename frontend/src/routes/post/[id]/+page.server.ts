import { error } from '@sveltejs/kit';

import { Strings } from '#lib/strings.ts';

import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
	const { container } = locals;

	const postStore = container.createPostLoadedStore();
	const relatedPostsStore = container.createRelatedPostsLoadedStore();

	const [postState, relatedPostsState] = await Promise.all([
		postStore.trigger(params.id),
		relatedPostsStore.trigger({ id: params.id }),
	]);
	if (!postState.data) {
		error(404, { message: Strings.POST_NOT_FOUND });
	}

	return {
		id: params.id,
		dehydratedData: postState.data.dehydrate(),
		dehydratedRelatedPosts: (relatedPostsState.data ?? []).map((post) => post.dehydrate()),
	};
};
