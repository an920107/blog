<script lang="ts">
	import '@fortawesome/fontawesome-free/css/all.min.css';
	import '../app.css';

	import { ModeWatcher } from 'mode-watcher';
	import { setContext } from 'svelte';

	import { Container } from '#lib/container.ts';
	import { LabelsListedStore } from '#lib/label/adapter/presenter/store/labelsListedStore.ts';
	import PostSearchLauncher from '#lib/post/framework/ui/PostSearchLauncher.svelte';
	import { DrawerConfiguredStore } from '#lib/shared/adapter/presenter/store/drawerConfiguredStore.ts';
	import { Toaster } from '#lib/shared/framework/components/ui/sonner/index.ts';
	import { setContainer } from '#lib/shared/framework/ui/containerContext.ts';
	import Footer from '#lib/shared/framework/ui/Footer.svelte';
	import GoogleAdsense from '#lib/shared/framework/ui/GoogleAdsense.svelte';
	import GoogleAnalytics from '#lib/shared/framework/ui/GoogleAnalytics.svelte';
	import Navbar, { type NavigationActionProps } from '#lib/shared/framework/ui/Navbar.svelte';
	import NavigationDrawer from '#lib/shared/framework/ui/NavigationDrawer.svelte';
	import { Strings } from '#lib/strings.ts';
	import { resolve } from '$app/paths';

	const container = new Container(fetch);
	setContainer(container);

	const drawerConfiguredStore = container.createDrawerConfiguredStore();
	setContext(DrawerConfiguredStore.name, drawerConfiguredStore);

	// Provided globally so the navbar search dialog works on every page.
	const labelsListedStore = container.createLabelsListedStore();
	setContext(LabelsListedStore.name, labelsListedStore);

	const navigationActions: NavigationActionProps[] = [
		{ href: resolve('/'), label: Strings.HOME },
		{ href: resolve('/post'), label: Strings.POST },
	];
</script>

<GoogleAnalytics />
<GoogleAdsense />
<ModeWatcher themeColors={{ light: '#ffffff', dark: '#161b22' }} />
<svelte:head>
	<meta name="app-version" content={App.__VERSION__} />
</svelte:head>
<div class="min-h-screen">
	<Toaster />
	<Navbar actions={navigationActions}>
		{#snippet search()}
			<PostSearchLauncher />
		{/snippet}
	</Navbar>
	<NavigationDrawer />
	<main class="pt-toolbar-height">
		<slot />
	</main>
</div>
<Footer />
