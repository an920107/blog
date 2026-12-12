<script lang="ts">
	import type { PostViewModel } from '#lib/post/adapter/presenter/viewModel/postViewModel.ts';
	import MarkdownRenderer from '#lib/post/framework/ui/MarkdownRenderer.svelte';
	import PostHeader from '#lib/post/framework/ui/PostHeader.svelte';
	import { Button } from '#lib/shared/framework/components/ui/button/index.ts';
	import { Strings } from '#lib/strings.ts';
	import { resolve } from '$app/paths';

	const { posts }: { posts: readonly PostViewModel[] } = $props();
</script>

{#if posts.length > 0}
	<section class="border-t border-border" aria-label={Strings.RECOMMENDED_POSTS}>
		<div class="divide-y divide-border">
			{#each posts as relatedPost (relatedPost.id)}
				{@const postUrl = resolve('/post/[id]', { id: relatedPost.info.semanticId })}
				<article class="prose max-w-none py-16 prose-gray">
					<p class="not-prose mb-4 text-sm font-semibold tracking-wider text-muted-foreground">
						{Strings.RECOMMENDED_POSTS}
					</p>
					<PostHeader
						class="mb-4"
						postInfo={relatedPost.info}
						titleHref={postUrl}
						showPublishedTime={false}
					/>
					<div class="relative">
						<div
							class="pointer-events-none max-h-56 min-h-36 overflow-hidden select-none sm:max-h-64"
							aria-hidden="true"
						>
							<MarkdownRenderer content={relatedPost.content} maxBlocks={5} />
						</div>
						<div
							class="absolute inset-x-0 bottom-0 flex h-32 items-end justify-center bg-linear-to-t from-background from-25% via-background/90 via-60% to-transparent pb-2"
						>
							<Button
								href={postUrl}
								variant="outline"
								size="sm"
								class="not-prose rounded-full bg-background/95 px-5 shadow-xs backdrop-blur-xs"
							>
								{Strings.READ_FULL_POST}
							</Button>
						</div>
					</div>
				</article>
			{/each}
		</div>
	</section>
{/if}
