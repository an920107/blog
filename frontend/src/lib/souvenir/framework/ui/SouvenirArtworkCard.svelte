<script lang="ts">
	import { Links } from '#lib/links.ts';
	import { cn } from '#lib/shared/framework/components/utils.ts';
	import { Strings } from '#lib/strings.ts';

	let imageSrc = $state(Links.SOUVENIR_IMAGE.href);
	let usingFallback = $state(false);
</script>

<div
	class={cn(
		'overflow-hidden rounded-2xl border bg-card',
		'md:max-w-lg min-[50rem]:max-w-xl min-[56rem]:max-w-2xl lg:max-w-3xl'
	)}
>
	<div class="flex aspect-square w-full items-center justify-center overflow-hidden bg-terminal-bg">
		<img
			src={imageSrc}
			alt={Strings.SOUVENIR_ARTWORK_ALT}
			onerror={() => {
				imageSrc = '/icon/logo-dark.svg';
				usingFallback = true;
			}}
			class={cn('h-full w-full', usingFallback ? 'object-contain p-10' : 'object-cover')}
		/>
	</div>
	<div
		class="flex flex-col gap-1 border-t border-border px-5 py-4 md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-2"
	>
		<span class="me-6 font-mono text-sm font-semibold text-heading">
			{Strings.SOUVENIR_TOKEN_NAME}
		</span>
		<span class="shrink-0 font-mono text-xs text-muted-foreground">
			{Strings.SOUVENIR_TOKEN_SPEC_SHORT}
		</span>
	</div>
</div>
