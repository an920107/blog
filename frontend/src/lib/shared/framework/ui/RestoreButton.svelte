<script lang="ts">
	import { onDestroy, onMount } from 'svelte';

	import { Button } from '#lib/shared/framework/components/ui/button/index.ts';

	const {
		for: htmlFor,
		defaultValue,
		postAction,
	}: {
		for: string;
		defaultValue: string;
		postAction?: () => void;
	} = $props();

	let hidden = $state(true);

	function onClick() {
		const input = document.getElementById(htmlFor) as HTMLInputElement | null;
		if (input) {
			input.value = defaultValue;
			input.dispatchEvent(new Event('input', { bubbles: true }));
			input.dispatchEvent(new Event('change', { bubbles: true }));
		}
		postAction?.();
	}

	onMount(() => {
		const input = document.getElementById(htmlFor) as HTMLInputElement | null;

		function handleInput() {
			hidden = input?.value === defaultValue;
		}

		handleInput();
		input?.addEventListener('input', handleInput);

		onDestroy(() => {
			input?.removeEventListener('input', handleInput);
		});
	});
</script>

<Button variant="ghost" size="icon-sm" {hidden} onclick={onClick}>
	<i class="fa-solid fa-rotate-left"></i>
</Button>
