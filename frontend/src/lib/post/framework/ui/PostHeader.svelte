<script lang="ts">
	/* eslint-disable svelte/no-navigation-without-resolve */

	import type { Snippet } from 'svelte';

	import PostLabel from '#lib/label/framework/ui/PostLabel.svelte';
	import type { PostInfoViewModel } from '#lib/post/adapter/presenter/viewModel/postInfoViewModel.ts';
	import { cn } from '#lib/shared/framework/components/utils.ts';
	import { Strings } from '#lib/strings.ts';
	import { resolve } from '$app/paths';

	const {
		postInfo,
		titleHref,
		showPublishedTime = true,
		actions,
		class: className,
	}: {
		postInfo: PostInfoViewModel;
		titleHref?: string;
		showPublishedTime?: boolean;
		actions?: Snippet;
		class?: string;
	} = $props();
</script>

<div class={cn('flex flex-col', className)}>
	{#if postInfo.labels.length > 0}
		<div class="mb-4 flex flex-row flex-wrap gap-2">
			{#each postInfo.labels as label (label.id)}
				<a
					href={`${resolve('/post')}?label_id=${label.id}`}
					class="not-prose"
					title={Strings.LOOK_FOR_POSTS_WITH_SAME_LABEL}
				>
					<PostLabel {label} />
				</a>
			{/each}
		</div>
	{/if}

	{#if titleHref}
		<h2 class="mt-0 text-2xl leading-tight font-bold text-heading sm:text-3xl">
			<a href={titleHref} class="not-prose text-heading transition-colors hover:text-brand-accent">
				{postInfo.title}
			</a>
		</h2>
	{:else}
		<h1 class="text-3xl leading-tight font-bold text-heading sm:text-4xl md:text-5xl">
			{postInfo.title}
		</h1>
	{/if}

	<p>{postInfo.description}</p>
	{#if showPublishedTime && postInfo.publishedTime}
		<p class="text-muted-foreground">{postInfo.publishedTime.toLocalISODate()}</p>
	{/if}
	{@render actions?.()}
</div>
