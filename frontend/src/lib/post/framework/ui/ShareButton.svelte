<script lang="ts">
	import type { Snippet } from 'svelte';

	import { cn } from '#lib/shared/framework/components/utils.ts';

	const {
		url,
		label,
		onclick,
		class: className,
		children,
	}: {
		url?: URL;
		label: string;
		onclick?: () => void;
		class?: string;
		children: Snippet;
	} = $props();
</script>

<div
	class={cn(
		'size-11 rounded-full border border-border bg-card',
		'hover:border-border-strong hover:bg-accent',
		className
	)}
>
	{#if url}
		<a
			href={url.href}
			rel="external"
			target="_blank"
			aria-label={label}
			class="flex size-full cursor-pointer items-center justify-center text-muted-foreground no-underline"
		>
			{@render children()}
		</a>
	{:else}
		<button
			type="button"
			aria-label={label}
			class="flex size-full cursor-pointer items-center justify-center text-muted-foreground"
			{onclick}
		>
			{@render children()}
		</button>
	{/if}
</div>
