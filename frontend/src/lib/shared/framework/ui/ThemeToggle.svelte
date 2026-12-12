<script lang="ts">
	import { toggleMode } from 'mode-watcher';

	import { cn } from '#lib/shared/framework/components/utils.ts';
	import { Strings } from '#lib/strings.ts';

	const { class: className }: { class?: string } = $props();
</script>

<button
	type="button"
	class={cn(
		'inline-flex items-center justify-center text-heading transition-colors duration-200',
		'focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none',
		'md:h-6 md:rounded md:px-1.5 md:py-0 md:hover:bg-accent',
		className
	)}
	aria-label={Strings.TOGGLE_THEME}
	title={Strings.TOGGLE_THEME}
	onclick={toggleMode}
>
	<span class="inline-flex items-center justify-center dark:hidden">
		<i class="fa-solid fa-moon text-base" aria-hidden="true"></i>
	</span>
	<span class="hidden items-center justify-center dark:inline-flex">
		<i class="fa-solid fa-sun text-base" aria-hidden="true"></i>
	</span>
</button>
