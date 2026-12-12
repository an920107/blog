<script lang="ts">
	import { onDestroy, onMount, type Snippet } from 'svelte';

	import TerminalCursor from '#lib/home/framework/ui/TerminalCursor.svelte';
	import { Strings } from '#lib/strings.ts';

	const { children }: { children: Snippet } = $props();

	let timeText: string = $state('');
	let timeUpdateInterval: ReturnType<typeof setInterval> | null = null;

	function dateToLocaleString(date: Date): string {
		return date.toLocaleString('en-US', {
			hour12: false,
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit',
		});
	}

	onMount(() => {
		timeText = dateToLocaleString(new Date());
		timeUpdateInterval = setInterval(() => {
			timeText = dateToLocaleString(new Date());
		}, 1000);
	});

	onDestroy(() => {
		if (timeUpdateInterval != null) {
			clearInterval(timeUpdateInterval);
			timeUpdateInterval = null;
		}
	});
</script>

<div class="flex w-full flex-col pt-1.5 leading-5 md:pt-2.5 md:leading-7">
	<div class="flex w-full flex-row flex-nowrap items-center gap-x-1.5 text-nowrap md:gap-x-2">
		<span>
			<span>╭─  {Strings.TERMINAL_USER} </span>
			<span class="text-terminal-path">
				~<span class="max-md:hidden">{Strings.TERMINAL_PATH}</span>
			</span>
		</span>
		<div class="h-0.5 w-full bg-terminal-foreground"></div>
		<span> {timeText}</span>
	</div>
	<div class="flex w-full flex-row items-center gap-x-1.5 md:gap-x-2">
		<span class="shrink-0">
			╰─<span class="text-terminal-prompt">❯</span>
		</span>
		{@render children()}
		<TerminalCursor />
	</div>
</div>
