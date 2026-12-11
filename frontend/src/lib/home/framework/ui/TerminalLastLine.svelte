<script lang="ts">
	import { onDestroy, onMount } from 'svelte';

	import TerminalPromptLine from '$lib/home/framework/ui/TerminalPromptLine.svelte';

	let { text, onComplete: onCompleted }: { text: string; onComplete: () => void } = $props();

	let showingText: string = $state('');

	let startTimeout: ReturnType<typeof setTimeout> | null = null;
	let completeTimeout: ReturnType<typeof setTimeout> | null = null;
	let textUpdateInterval: ReturnType<typeof setInterval> | null = null;

	onMount(() => {
		startTimeout = setTimeout(() => {
			textUpdateInterval = setInterval(() => {
				if (showingText.length < text.length) {
					showingText += text[showingText.length];
				} else {
					if (textUpdateInterval != null) {
						clearInterval(textUpdateInterval);
						textUpdateInterval = null;
					}
					completeTimeout = setTimeout(onCompleted, 300);
				}
			}, 50);
		}, 300);
	});

	onDestroy(() => {
		if (startTimeout != null) {
			clearTimeout(startTimeout);
			startTimeout = null;
		}
		if (completeTimeout != null) {
			clearTimeout(completeTimeout);
			completeTimeout = null;
		}
		if (textUpdateInterval != null) {
			clearInterval(textUpdateInterval);
			textUpdateInterval = null;
		}
	});
</script>

<TerminalPromptLine>
	<span>{showingText}</span>
</TerminalPromptLine>
