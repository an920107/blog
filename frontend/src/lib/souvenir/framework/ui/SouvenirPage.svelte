<script lang="ts">
	import { Environment } from '#lib/environment.ts';
	import { Links } from '#lib/links.ts';
	import MarkdownRenderer from '#lib/post/framework/ui/MarkdownRenderer.svelte';
	import { cn } from '#lib/shared/framework/components/utils.ts';
	import generateTitle from '#lib/shared/framework/ui/generateTitle.ts';
	import OpenGraph from '#lib/shared/framework/ui/OpenGraph.svelte';
	import type { SouvenirContractInfoViewModel } from '#lib/souvenir/adapter/presenter/viewModel/souvenirContractInfoViewModel.ts';
	import type { MockSouvenirScenario } from '#lib/souvenir/framework/mock/mockSouvenirScenario.ts';
	import SouvenirArtworkCard from '#lib/souvenir/framework/ui/SouvenirArtworkCard.svelte';
	import SouvenirMintPanel from '#lib/souvenir/framework/ui/SouvenirMintPanel.svelte';
	import SouvenirMockControls from '#lib/souvenir/framework/ui/SouvenirMockControls.svelte';
	import { Strings } from '#lib/strings.ts';
	import { dev } from '$app/env';

	const {
		contractInfo,
		mockScenario = null,
	}: {
		contractInfo: SouvenirContractInfoViewModel;
		mockScenario?: MockSouvenirScenario | null;
	} = $props();
</script>

<svelte:head>
	<title>{generateTitle(Strings.SOUVENIR)}</title>
	<meta name="description" content={Strings.SOUVENIR_DESCRIPTION} />
</svelte:head>

<OpenGraph
	title={Strings.SOUVENIR_TITLE}
	description={Strings.SOUVENIR_DESCRIPTION}
	url={new URL('souvenir', Environment.APP_BASE_URL)}
	image={Links.SOUVENIR_IMAGE}
	labels={[]}
/>

<section class="content-container py-12 md:py-16">
	<header
		class={cn('mb-10', 'md:max-w-lg min-[50rem]:max-w-xl min-[56rem]:max-w-2xl lg:max-w-3xl')}
	>
		<MarkdownRenderer content={Strings.SOUVENIR_HEADER_CONTENT()} />
	</header>

	<div class="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
		<div class="lg:col-span-5">
			<SouvenirArtworkCard />
		</div>
		<div
			class={cn(
				'flex flex-col gap-6 lg:col-span-7',
				'md:max-w-lg min-[50rem]:max-w-xl min-[56rem]:max-w-2xl lg:max-w-3xl'
			)}
		>
			{#if dev && mockScenario !== null}
				<SouvenirMockControls scenario={mockScenario} />
			{/if}
			<SouvenirMintPanel />

			<div class="rounded-2xl border border-border bg-card p-6">
				<h2 class="flex items-center gap-2 text-lg font-bold text-heading">
					<i class="fa-solid fa-shield-halved text-brand-accent"></i>
					<span>{Strings.SOUVENIR_SAFETY_TITLE}</span>
				</h2>
				<div class="mt-4">
					<MarkdownRenderer content={Strings.SOUVENIR_SAFETY_CONTENT} />
				</div>
			</div>

			<div class="rounded-2xl border border-border bg-card p-6">
				<h2 class="flex items-center gap-2 text-lg font-bold text-heading">
					<i class="fa-solid fa-code text-brand-accent"></i>
					<span>{Strings.SOUVENIR_VERIFY_TITLE}</span>
				</h2>

				<div class="mt-4 overflow-x-auto">
					<MarkdownRenderer
						content={Strings.SOUVENIR_VERIFY_CONTENT({
							extensionLabel: contractInfo.extensionAddress.truncated,
							extensionUrl: contractInfo.extensionAddress.etherscanUrl,
							creatorLabel: contractInfo.creatorContractAddress.truncated,
							creatorUrl: contractInfo.creatorContractAddress.etherscanUrl,
							contractSourceUrl: Links.SOUVENIR_CONTRACT_SOURCE,
							blogSourceUrl: Links.SOURCE_CODE,
							metadataUrl: Links.SOUVENIR_METADATA,
							openseaUrl: Links.SOUVENIR_OPENSEA_COLLECTION,
						})}
					/>
				</div>
			</div>
		</div>
	</div>
</section>
