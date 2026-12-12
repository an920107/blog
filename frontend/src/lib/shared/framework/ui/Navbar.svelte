<script module lang="ts">
	export interface NavigationActionProps {
		href: string;
		label: string;
	}
</script>

<script lang="ts">
	/* eslint-disable svelte/no-navigation-without-resolve */

	import { getContext, onDestroy, onMount, type Snippet } from 'svelte';

	import { DrawerConfiguredStore } from '#lib/shared/adapter/presenter/store/drawerConfiguredStore.ts';
	import { cn } from '#lib/shared/framework/components/utils.ts';
	import ThemeToggle from '#lib/shared/framework/ui/ThemeToggle.svelte';
	import { Strings } from '#lib/strings.ts';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';

	const { actions, search }: { actions: NavigationActionProps[]; search?: Snippet } = $props();

	const drawerConfiguredStore = getContext<DrawerConfiguredStore>(DrawerConfiguredStore.name);
	const drawerConfiguredState = $derived($drawerConfiguredStore);
	const drawerViewModel = $derived(drawerConfiguredState?.data);
	const { trigger: configureDrawer } = drawerConfiguredStore;

	function setDrawerOpen(isOpen: boolean) {
		if (drawerViewModel) {
			configureDrawer(drawerViewModel.copyWith({ isOpen }));
		}
	}

	let isVisible = $state(true);
	let lastScrollY = $state(0);

	onMount(() => {
		function handleScroll() {
			const currentScrollY = window.scrollY;

			// If at top, always show
			if (currentScrollY <= 0) {
				isVisible = true;
				lastScrollY = currentScrollY;
				return;
			}

			// Show when scrolling up, hide when scrolling down
			if (currentScrollY < lastScrollY) {
				isVisible = true;
			} else if (currentScrollY > lastScrollY && currentScrollY > 100) {
				// Only hide after scrolling down 100px
				isVisible = false;
			}

			lastScrollY = currentScrollY;
		}

		window.addEventListener('scroll', handleScroll, { passive: true });
		onDestroy(() => {
			window.removeEventListener('scroll', handleScroll);
		});
	});

	onMount(() => {
		if (drawerViewModel) {
			configureDrawer(drawerViewModel.copyWith({ actions: actionLinks }));
		}
	});
</script>

<!-- `<nav>` is `position: fixed`, so it sizes to the viewport rather than <body>.
     bits-ui compensates <body> with padding while it locks scrolling; mirror it here so
     the navbar content stays put when a dialog opens and the scrollbar disappears. -->
<nav
	class={cn(
		'fixed top-0 right-0 left-0 z-50 border-b border-border-strong bg-background',
		'transition-transform duration-300',
		isVisible ? 'translate-y-0' : '-translate-y-full'
	)}
	style="padding-right: var(--scrollbar-width, 0px);"
>
	<div
		class={cn(
			'mx-auto h-toolbar-height max-w-7xl px-4 md:px-6',
			'flex flex-row items-center justify-between'
		)}
	>
		<a class="flex flex-row items-center gap-x-2" href={resolve('/')}>
			<img class="mt-1 size-10 dark:hidden" src="/icon/logo-light.svg" alt={Strings.LOGO_ALT} />
			<img
				class="mt-1 hidden size-10 dark:block"
				src="/icon/logo-dark.svg"
				alt={Strings.LOGO_ALT}
			/>
			<span class="text-2xl font-black text-heading">魚之魷魂</span>
		</a>

		<div class="flex flex-row items-center gap-x-6 md:gap-x-8">
			{@render search?.()}
			<div class="flex flex-row items-center gap-x-6 max-md:hidden">
				{@render actionLinks()}
				<ThemeToggle />
			</div>
			<ThemeToggle class="md:hidden" />
			<button
				type="button"
				class="md:hidden"
				aria-label={Strings.OPEN_MENU}
				aria-expanded={drawerViewModel?.isOpen ?? false}
				onclick={() => setDrawerOpen(true)}
			>
				<i class="fa-solid fa-bars size-2"></i>
			</button>
		</div>
	</div>
</nav>

{#snippet actionLinks()}
	{#each actions as action (action.href)}
		{@const { href, label } = action}
		{@const isSelected = page.url.pathname === href || page.url.pathname.startsWith(href + '/')}
		<a
			{href}
			class={cn(
				'rounded-[0.375rem] px-2.5 py-1 font-extrabold md:rounded md:px-1.5 md:py-0',
				isSelected ? 'bg-brand text-brand-foreground' : 'bg-transparent text-heading',
				'transition-colors duration-200',
				isSelected ? 'hover:bg-brand-hover' : 'hover:bg-accent'
			)}
			onclick={() => {
				// Resetting scroll position by set `top` as 0 since drawer prevents scrolling
				document.body.style.top = '0px';
				setTimeout(() => setDrawerOpen(false), 200);
			}}
		>
			{label}
		</a>
	{/each}
{/snippet}
