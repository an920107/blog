<script lang="ts">
	import { setContext } from 'svelte';

	import { PostLoadedStore } from '#lib/post/adapter/presenter/store/postLoadedStore.ts';
	import { RelatedPostsLoadedStore } from '#lib/post/adapter/presenter/store/relatedPostsLoadedStore.ts';
	import { PostViewModel } from '#lib/post/adapter/presenter/viewModel/postViewModel.ts';
	import PostContentPage from '#lib/post/framework/ui/PostContentPage.svelte';
	import { getContainer } from '#lib/shared/framework/ui/containerContext.ts';

	import type { PageProps } from './$types';

	const { data }: PageProps = $props();
	const id = $derived(data.id);
	const container = getContainer();

	const getInitialPost = () => PostViewModel.rehydrate(data.dehydratedData);
	const getInitialRelatedPosts = () =>
		data.dehydratedRelatedPosts.map((post) => PostViewModel.rehydrate(post));

	const postStore = container.createPostLoadedStore(getInitialPost());
	const relatedPostsStore = container.createRelatedPostsLoadedStore(getInitialRelatedPosts());
	setContext(PostLoadedStore.name, postStore);
	setContext(RelatedPostsLoadedStore.name, relatedPostsStore);

	$effect(() => {
		postStore.setData(PostViewModel.rehydrate(data.dehydratedData));
		relatedPostsStore.setData(
			data.dehydratedRelatedPosts.map((post) => PostViewModel.rehydrate(post))
		);
	});
</script>

{#key id}
	<PostContentPage {id} />
{/key}
