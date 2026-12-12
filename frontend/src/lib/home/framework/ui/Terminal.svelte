<script lang="ts">
	import { onDestroy, onMount } from 'svelte';

	import TerminalLastLine from '#lib/home/framework/ui/TerminalLastLine.svelte';
	import TerminalNormalLine from '#lib/home/framework/ui/TerminalNormalLine.svelte';
	import TerminalPromptLine from '#lib/home/framework/ui/TerminalPromptLine.svelte';
	import { cn } from '#lib/shared/framework/components/utils.ts';
	import { Strings } from '#lib/strings.ts';
	import { resolve } from '$app/paths';

	const lines = Strings.SELF_INTRODUCTION_LINES;
	const promptActionClass =
		'min-w-0 cursor-pointer truncate text-left text-terminal-foreground/45 transition-colors hover:text-terminal-prompt focus-visible:text-terminal-prompt focus-visible:outline-none';

	let isReady: boolean = $state(false);
	let currentIndex: number = $state(0);
	let showSouvenirHelp: boolean = $state(false);

	let element: HTMLDivElement | null = null;
	let observer: IntersectionObserver | null = null;

	onMount(() => {
		if (!element) {
			return;
		}

		observer = new IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					if (entry.isIntersecting) {
						isReady = true;
						observer?.disconnect();
					}
				});
			},
			{ threshold: 1 }
		);

		observer.observe(element);
	});

	onDestroy(() => {
		observer?.disconnect();
		observer = null;
	});

	function onLastLineComplete() {
		if (currentIndex < lines.length) {
			currentIndex++;
		}
	}
</script>

<div
	class="content-container flex flex-col items-center justify-center gap-y-2.5 py-32 md:gap-y-8 md:px-24 md:py-32"
>
	<div
		bind:this={element}
		class={cn(
			'flex w-full flex-col gap-y-1.5 p-4 pb-28 md:gap-y-2.5 md:p-8 md:pb-32',
			'border-terminal-border bg-terminal-bg',
			'rounded-2xl border-4 shadow-lg md:rounded-3xl md:border-8 md:shadow-xl',
			'font-mono font-medium text-terminal-foreground md:text-lg',
			'transition-opacity duration-300',
			isReady ? 'opacity-100' : 'opacity-0'
		)}
	>
		{#each lines.slice(0, currentIndex) as line, index (index)}
			<TerminalNormalLine text={line} />
		{/each}

		{#if isReady}
			{#if currentIndex < lines.length}
				{#key currentIndex}
					<TerminalLastLine text={lines[currentIndex]} onComplete={onLastLineComplete} />
				{/key}
			{:else if !showSouvenirHelp}
				<TerminalPromptLine>
					<button type="button" onclick={() => (showSouvenirHelp = true)} class={promptActionClass}>
						{Strings.TERMINAL_COMMAND_SOUVENIR_HELP_HINT}
					</button>
				</TerminalPromptLine>
			{:else}
				<TerminalNormalLine text={Strings.TERMINAL_COMMAND_SOUVENIR_HELP_HINT} />
				{@render souvenirHelpOutput()}
				<TerminalPromptLine>
					<a href={resolve('/souvenir')} class={promptActionClass}>
						{Strings.TERMINAL_COMMAND_SOUVENIR_HINT}
					</a>
				</TerminalPromptLine>
			{/if}
		{/if}
	</div>
</div>

{#snippet souvenirHelpOutput()}
	<div class="flex flex-col gap-y-1 pl-4 md:pl-5">
		<p class="text-terminal-foreground/80">{Strings.TERMINAL_COMMAND_SOUVENIR_HELP_CONTENT}</p>
	</div>
{/snippet}
