<script lang="ts">
	import { getContext, onMount } from 'svelte';

	import { Environment } from '#lib/environment.ts';
	import { PostsListedStore } from '#lib/post/adapter/presenter/store/postsListedStore.ts';
	import PostPreview from '#lib/post/framework/ui/PostPreview.svelte';
	import generateTitle from '#lib/shared/framework/ui/generateTitle.ts';
	import NotFoundPage from '#lib/shared/framework/ui/NotFoundPage.svelte';
	import OpenGraph from '#lib/shared/framework/ui/OpenGraph.svelte';
	import StructuredData from '#lib/shared/framework/ui/StructuredData.svelte';
	import { Strings } from '#lib/strings.ts';

	const { keyword, labelId }: { keyword?: string; labelId?: number } = $props();

	const store = getContext<PostsListedStore>(PostsListedStore.name);
	const state = $derived($store);
	const { trigger: loadPosts } = store;

	const isPostsEmpty = $derived(
		(state.isSuccess() && state.data !== null && state.data.length === 0) || state.isError()
	);

	onMount(() => loadPosts({ showUnpublished: false, keyword, labelId }));
</script>

<svelte:head>
	<title>{generateTitle(isPostsEmpty ? Strings.EMPTY_POSTS : Strings.POST)}</title>
	<meta name="description" content={Strings.POST_OVERALL_DESCRIPTION} />
</svelte:head>

{#if isPostsEmpty}
	<NotFoundPage title={Strings.EMPTY_POSTS} />
{:else}
	{#if state.data}
		<StructuredData
			props={{
				type: 'CollectionPage',
				url: new URL('post', Environment.APP_BASE_URL),
				name: '文章',
				description: Strings.POST_OVERALL_DESCRIPTION,
				mainEntity: {
					numberOfItems: state.data.length,
					itemListElement: state.data.map((postInfo) => ({
						type: 'BlogPosting',
						url: new URL(`post/${postInfo.semanticId}`, Environment.APP_BASE_URL),
						headline: postInfo.title,
						name: postInfo.title,
						description: postInfo.description,
						datePublished: postInfo.publishedTime!.nativeDate,
						image: postInfo.previewImageUrl,
						articleSection: postInfo.labels.map((label) => label.name),
					})),
				},
			}}
		/>
	{/if}

	<OpenGraph
		title={Strings.POST}
		description={Strings.POST_OVERALL_DESCRIPTION}
		url={new URL('post', Environment.APP_BASE_URL)}
		image={new URL('favicon.svg', Environment.APP_BASE_URL)}
		labels={[]}
	/>

	<div class="content-container pb-16">
		<h1 class="py-9 text-center text-3xl font-bold text-heading md:py-20 md:text-5xl">文章</h1>
		<div class="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-y-8 lg:grid-cols-3">
			{#each state.data ?? [] as postInfo (postInfo.id)}
				<PostPreview {postInfo} />
			{/each}
		</div>
	</div>
{/if}
