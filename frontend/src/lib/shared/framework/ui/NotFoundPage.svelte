<script lang="ts">
	import generateTitle from '#lib/shared/framework/ui/generateTitle.ts';
	import { Strings } from '#lib/strings.ts';

	const { title } = $props();
</script>

<svelte:head>
	<title>{generateTitle(title)}</title>
</svelte:head>
<div
	class="mx-auto flex min-h-content-height max-w-7xl flex-col items-center justify-center px-4 md:px-6"
>
	<div class="flex flex-row flex-wrap items-end justify-center gap-4 md:gap-x-6">
		<h1 class="shrink-0 text-5xl font-extrabold text-heading underline md:text-7xl">{title}</h1>
		<h2
			class="flex shrink-0 flex-row items-center gap-x-2 text-2xl font-bold md:gap-x-2.5 md:text-3xl"
		>
			<div class="h-7 w-1.5 bg-heading md:h-9 md:w-2"></div>
			<div class="rounded-md bg-brand px-1 py-px md:px-1.5 md:py-0.5">
				<span class="text-brand-foreground">{Strings.NOT_FOUND_LEFT}</span>
			</div>
			<span class="text-heading">{Strings.NOT_FOUND_RIGHT}</span>
		</h2>
	</div>
</div>
