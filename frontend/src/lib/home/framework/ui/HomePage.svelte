<script lang="ts">
	import { Environment } from '#lib/environment.ts';
	import Motto from '#lib/home/framework/ui/Motto.svelte';
	import Terminal from '#lib/home/framework/ui/Terminal.svelte';
	import TitleScreen from '#lib/home/framework/ui/TitleScreen.svelte';
	import generateTitle from '#lib/shared/framework/ui/generateTitle.ts';
	import OpenGraph from '#lib/shared/framework/ui/OpenGraph.svelte';
	import StructuredData from '#lib/shared/framework/ui/StructuredData.svelte';
	import { Strings } from '#lib/strings.ts';
</script>

<svelte:head>
	<title>{generateTitle()}</title>
	<meta name="description" content={Strings.SELF_INTRODUCTION_LINES.join('，')} />
</svelte:head>

<StructuredData
	props={{
		type: 'Person',
	}}
/>

<OpenGraph
	title={Strings.HOME}
	description={Strings.SELF_INTRODUCTION_LINES.join('，')}
	url={new URL('', Environment.APP_BASE_URL)}
	image={new URL('favicon.svg', Environment.APP_BASE_URL)}
	labels={[]}
/>

<div>
	<TitleScreen />
	<Terminal />
	<Motto />
</div>
