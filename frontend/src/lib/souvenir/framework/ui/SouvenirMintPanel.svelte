<script lang="ts">
	import { getContext, onDestroy, onMount } from 'svelte';
	import { toast } from 'svelte-sonner';

	import { Links } from '#lib/links.ts';
	import MarkdownRenderer from '#lib/post/framework/ui/MarkdownRenderer.svelte';
	import { Button } from '#lib/shared/framework/components/ui/button/index.ts';
	import { EligibilityCheckedStore } from '#lib/souvenir/adapter/presenter/store/eligibilityCheckedStore.ts';
	import { NetworkSwitchedStore } from '#lib/souvenir/adapter/presenter/store/networkSwitchedStore.ts';
	import { SouvenirMintedStore } from '#lib/souvenir/adapter/presenter/store/souvenirMintedStore.ts';
	import { WalletConnectedStore } from '#lib/souvenir/adapter/presenter/store/walletConnectedStore.ts';
	import { WalletsDiscoveredStore } from '#lib/souvenir/adapter/presenter/store/walletsDiscoveredStore.ts';
	import type { MintReceiptViewModel } from '#lib/souvenir/adapter/presenter/viewModel/mintReceiptViewModel.ts';
	import { formatSouvenirError } from '#lib/souvenir/adapter/presenter/viewModel/souvenirErrorMessage.ts';
	import type { WalletConnectionViewModel } from '#lib/souvenir/adapter/presenter/viewModel/walletConnectionViewModel.ts';
	import type { WalletOptionViewModel } from '#lib/souvenir/adapter/presenter/viewModel/walletOptionViewModel.ts';
	import { Strings } from '#lib/strings.ts';

	const walletsDiscoveredStore = getContext<WalletsDiscoveredStore>(WalletsDiscoveredStore.name);
	const walletsDiscoveredState = $derived($walletsDiscoveredStore);
	const { trigger: discoverWallets } = walletsDiscoveredStore;

	const walletConnectedStore = getContext<WalletConnectedStore>(WalletConnectedStore.name);
	const walletConnectedState = $derived($walletConnectedStore);
	const { trigger: connectWallet } = walletConnectedStore;

	const networkSwitchedStore = getContext<NetworkSwitchedStore>(NetworkSwitchedStore.name);
	const networkSwitchedState = $derived($networkSwitchedStore);
	const { trigger: switchNetwork } = networkSwitchedStore;

	const eligibilityCheckedStore = getContext<EligibilityCheckedStore>(EligibilityCheckedStore.name);
	const eligibilityCheckedState = $derived($eligibilityCheckedStore);
	const { trigger: checkEligibility } = eligibilityCheckedStore;

	const souvenirMintedStore = getContext<SouvenirMintedStore>(SouvenirMintedStore.name);
	const souvenirMintedState = $derived($souvenirMintedStore);
	const mintProgressStore = souvenirMintedStore.progress;
	const mintProgress = $derived($mintProgressStore);
	const { trigger: mintSouvenir } = souvenirMintedStore;

	let walletPickerOpen = $state(false);
	let noWalletNotified = $state(false);
	let dismissedError = $state<unknown>(null);

	let lastCheckedAddress = '';
	let lastCheckedKey = '';

	const wallets = $derived(walletsDiscoveredState.data ?? []);
	const connection = $derived(walletConnectedState.data);
	const eligibility = $derived(eligibilityCheckedState.data);
	const mintReceipt = $derived(souvenirMintedState.data);
	const showNoWalletNotice = $derived(noWalletNotified && wallets.length === 0);

	const activeStoreError = $derived.by(() => {
		if (souvenirMintedState.isError()) {
			return souvenirMintedState.error;
		}
		if (networkSwitchedState.isError()) {
			return networkSwitchedState.error;
		}
		if (eligibilityCheckedState.isError()) {
			return eligibilityCheckedState.error;
		}
		if (walletConnectedState.isError()) {
			return walletConnectedState.error;
		}
		return null;
	});

	const errorMessage = $derived(
		activeStoreError !== null && activeStoreError !== dismissedError
			? formatSouvenirError(activeStoreError)
			: null
	);

	const isBusy = $derived(
		walletConnectedState.isLoading() ||
			networkSwitchedState.isLoading() ||
			eligibilityCheckedState.isLoading() ||
			souvenirMintedState.isLoading()
	);

	async function runEligibilityCheck(activeConnection: WalletConnectionViewModel) {
		dismissedError = null;
		await checkEligibility(activeConnection.toEntity());
	}

	$effect(() => {
		if (!connection) {
			if (lastCheckedKey !== '') {
				lastCheckedAddress = '';
				lastCheckedKey = '';
				eligibilityCheckedStore.reset();
				souvenirMintedStore.reset();
				dismissedError = null;
			}
			return;
		}

		const addressValue = connection.address.full;
		if (lastCheckedAddress && lastCheckedAddress !== addressValue) {
			souvenirMintedStore.reset();
			dismissedError = null;
		}
		lastCheckedAddress = addressValue;

		if (connection.isWrongNetwork) {
			lastCheckedKey = `${addressValue}:${connection.chainId}`;
			eligibilityCheckedStore.reset();
			return;
		}

		const key = `${addressValue}:${connection.chainId}`;
		if (key !== lastCheckedKey) {
			lastCheckedKey = key;
			void runEligibilityCheck(connection);
		}
	});

	async function handleConnectClick() {
		dismissedError = null;
		const currentWallets = wallets.length === 0 ? ((await discoverWallets()).data ?? []) : wallets;

		if (currentWallets.length === 0) {
			walletConnectedStore.reset();
			noWalletNotified = true;
			return;
		}

		noWalletNotified = false;
		if (currentWallets.length === 1) {
			await handleSelectWallet(currentWallets[0].id);
			return;
		}

		walletPickerOpen = !walletPickerOpen;
	}

	async function handleSelectWallet(walletId: string) {
		walletPickerOpen = false;
		noWalletNotified = false;
		dismissedError = null;
		souvenirMintedStore.reset();
		eligibilityCheckedStore.reset();
		lastCheckedKey = '';

		const state = await connectWallet(walletId);
		if (state.isError()) {
			toast.error(formatSouvenirError(state.error));
		}
	}

	function handleDisconnect() {
		walletPickerOpen = false;
		dismissedError = null;
		lastCheckedAddress = '';
		lastCheckedKey = '';
		eligibilityCheckedStore.reset();
		souvenirMintedStore.reset();
		networkSwitchedStore.reset();
		walletConnectedStore.disconnect();
	}

	async function handleSwitchNetwork() {
		dismissedError = null;
		const state = await switchNetwork();
		if (state.isSuccess()) {
			walletConnectedStore.setData(state.data);
		} else if (state.isError()) {
			toast.error(formatSouvenirError(state.error));
		}
	}

	async function handleMint() {
		if (!connection) {
			return;
		}
		dismissedError = null;
		const state = await mintSouvenir(connection.toEntity());
		if (state.isSuccess()) {
			toast.success(Strings.SOUVENIR_MINT_SUCCESS_TITLE);
		} else if (state.isError()) {
			toast.error(formatSouvenirError(state.error));
		}
	}

	onMount(() => {
		void discoverWallets();
	});

	onDestroy(() => {
		walletsDiscoveredStore.dispose();
		walletConnectedStore.dispose();
	});
</script>

<div class="flex flex-col gap-5 rounded-2xl border bg-card p-6">
	<h2 class="flex items-center gap-2 text-lg font-bold text-heading">
		<i class="fa-solid fa-cube text-brand-accent"></i>
		<span>{Strings.SOUVENIR_MINT_SECTION_TITLE}</span>
	</h2>

	{#if connection === null}
		{@render connectSection()}
	{:else}
		{@render connectedWalletBar(connection)}

		{#if connection.isWrongNetwork}
			{@render wrongNetworkCard()}
		{:else if eligibilityCheckedState.isLoading()}
			{@render checkingStatusCard()}
		{:else if mintReceipt !== null}
			{@render mintSuccessCard(mintReceipt)}
		{:else if eligibility?.status === 'paused'}
			{@render mintPausedCard()}
		{:else if eligibility?.status === 'already-claimed'}
			{@render alreadyClaimedCard()}
		{:else}
			{@render mintActionSection()}
		{/if}
	{/if}

	{#if errorMessage !== null}
		{@render errorBanner(errorMessage)}
	{/if}

	{@render escapeHatchHint()}
</div>

{#snippet walletIcon(wallet: WalletOptionViewModel)}
	{#if wallet.safeIconUri}
		<img src={wallet.safeIconUri} alt={wallet.name} class="size-5 rounded" />
	{:else}
		<i class="fa-solid fa-wallet text-brand-accent"></i>
	{/if}
{/snippet}

{#snippet connectSection()}
	<div class="flex flex-col gap-3">
		<Button
			size="lg"
			disabled={isBusy}
			class="w-full bg-brand text-brand-foreground hover:bg-brand-hover"
			onclick={handleConnectClick}
		>
			{#if walletConnectedState.isLoading()}
				<i class="fa-solid fa-spinner animate-spin"></i>
			{:else}
				<i class="fa-solid fa-wallet"></i>
			{/if}
			<span>{Strings.SOUVENIR_CONNECT_WALLET}</span>
		</Button>

		{#if walletPickerOpen && wallets.length > 1}
			{@render walletPicker()}
		{/if}

		{#if showNoWalletNotice}
			<p
				class="rounded-xl border border-border bg-muted p-4 text-sm leading-relaxed text-muted-foreground"
			>
				{Strings.SOUVENIR_NO_WALLET_DETECTED}
			</p>
		{/if}
	</div>
{/snippet}

{#snippet walletPicker()}
	<div class="flex flex-col gap-2 rounded-xl border border-border bg-muted/60 p-3">
		<p class="px-1 text-xs font-medium text-muted-foreground">
			{Strings.SOUVENIR_SELECT_WALLET}
		</p>
		{#each wallets as wallet (wallet.id)}
			<button
				type="button"
				class="flex items-center justify-between rounded-lg border border-border bg-card px-3.5 py-2.5 text-left text-sm font-medium text-heading transition-colors hover:bg-accent"
				onclick={() => handleSelectWallet(wallet.id)}
			>
				<span class="flex items-center gap-2.5">
					{@render walletIcon(wallet)}
					<span>{wallet.name}</span>
				</span>
				<i class="fa-solid fa-chevron-right text-xs text-muted-foreground"></i>
			</button>
		{/each}
	</div>
{/snippet}

{#snippet connectedWalletBar(activeConnection: WalletConnectionViewModel)}
	<div
		class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-muted/60 px-4 py-3"
	>
		<div class="flex items-center gap-2.5">
			{@render walletIcon(activeConnection.wallet)}
			<div class="flex flex-col">
				<span class="text-xs text-muted-foreground">
					{activeConnection.wallet.name}
				</span>
				<span
					class="font-mono text-sm font-semibold text-heading"
					title={activeConnection.address.full}
				>
					{activeConnection.address.truncated}
				</span>
			</div>
		</div>
		<Button variant="ghost" size="sm" disabled={isBusy} onclick={handleDisconnect}>
			{Strings.SOUVENIR_DISCONNECT_WALLET}
		</Button>
	</div>
{/snippet}

{#snippet wrongNetworkCard()}
	<div class="flex flex-col gap-3 rounded-xl border border-border-strong bg-muted p-4">
		<div class="flex flex-col gap-1">
			<p class="text-sm font-semibold text-heading">{Strings.SOUVENIR_WRONG_NETWORK_TITLE}</p>
			<p class="text-sm text-muted-foreground">{Strings.SOUVENIR_WRONG_NETWORK_DESCRIPTION}</p>
		</div>
		<Button
			size="default"
			disabled={networkSwitchedState.isLoading()}
			class="w-full bg-brand text-brand-foreground hover:bg-brand-hover"
			onclick={handleSwitchNetwork}
		>
			{#if networkSwitchedState.isLoading()}
				<i class="fa-solid fa-spinner animate-spin"></i>
				<span>{Strings.SOUVENIR_SWITCHING_NETWORK}</span>
			{:else}
				<span>{Strings.SOUVENIR_SWITCH_NETWORK}</span>
			{/if}
		</Button>
	</div>
{/snippet}

{#snippet checkingStatusCard()}
	<div
		class="flex items-center justify-center gap-2.5 rounded-xl border border-border bg-muted/40 py-6 text-sm text-muted-foreground"
	>
		<i class="fa-solid fa-spinner animate-spin"></i>
		<span>{Strings.SOUVENIR_CHECKING_STATUS}</span>
	</div>
{/snippet}

{#snippet mintSuccessCard(receipt: MintReceiptViewModel)}
	<div class="flex flex-col gap-4 rounded-xl border border-brand-accent/40 bg-brand/5 p-5">
		<div class="flex items-start justify-between gap-3">
			<div class="flex items-center gap-2.5">
				<i class="fa-solid fa-circle-check text-lg text-brand-accent"></i>
				<p class="text-base font-bold text-heading">{Strings.SOUVENIR_MINT_SUCCESS_TITLE}</p>
			</div>
			{#if receipt.tokenIdLabel !== null}
				<span
					class="rounded bg-muted px-2 py-0.5 font-mono text-xs font-semibold text-brand-accent"
				>
					{receipt.tokenIdLabel}
				</span>
			{/if}
		</div>
		<p class="text-sm leading-relaxed text-muted-foreground">
			{Strings.SOUVENIR_MINT_SUCCESS_DESCRIPTION}
		</p>
		<div class="flex flex-wrap gap-3">
			<Button
				href={receipt.openseaUrl.href}
				rel="external noopener noreferrer"
				target="_blank"
				class="bg-brand text-brand-foreground hover:bg-brand-hover"
			>
				<span>{Strings.SOUVENIR_VIEW_ON_OPENSEA}</span>
			</Button>
			<Button
				href={receipt.etherscanTxUrl.href}
				rel="external noopener noreferrer"
				target="_blank"
				variant="outline"
			>
				<span>{Strings.SOUVENIR_VIEW_TX_ON_ETHERSCAN}</span>
			</Button>
		</div>
	</div>
{/snippet}

{#snippet mintPausedCard()}
	<div class="flex flex-col gap-1 rounded-xl border border-border bg-muted p-4">
		<p class="text-sm font-semibold text-heading">{Strings.SOUVENIR_MINT_PAUSED_TITLE}</p>
		<p class="text-sm text-muted-foreground">{Strings.SOUVENIR_MINT_PAUSED_DESCRIPTION}</p>
	</div>
{/snippet}

{#snippet alreadyClaimedCard()}
	<div class="flex flex-col gap-3 rounded-xl border border-border bg-muted p-4">
		<div class="flex items-center gap-2">
			<i class="fa-solid fa-circle-check text-brand-accent"></i>
			<p class="text-sm font-semibold text-heading">{Strings.SOUVENIR_ALREADY_CLAIMED_TITLE}</p>
		</div>
		<p class="text-sm text-muted-foreground">{Strings.SOUVENIR_ALREADY_CLAIMED_DESCRIPTION}</p>
		<div>
			<Button
				href={Links.SOUVENIR_OPENSEA_COLLECTION.href}
				rel="external noopener noreferrer"
				target="_blank"
				variant="outline"
				size="sm"
			>
				<span>{Strings.SOUVENIR_VIEW_ON_OPENSEA}</span>
			</Button>
		</div>
	</div>
{/snippet}

{#snippet mintActionSection()}
	<div class="flex flex-col gap-2.5">
		<Button
			size="lg"
			disabled={isBusy}
			class="w-full bg-brand text-brand-foreground hover:bg-brand-hover"
			onclick={handleMint}
		>
			{#if mintProgress.stage === 'simulating'}
				<i class="fa-solid fa-spinner animate-spin"></i>
				<span>{Strings.SOUVENIR_MINT_SIMULATING}</span>
			{:else if mintProgress.stage === 'confirming-wallet'}
				<i class="fa-solid fa-spinner animate-spin"></i>
				<span>{Strings.SOUVENIR_MINT_CONFIRMING}</span>
			{:else if mintProgress.stage === 'pending-tx'}
				<i class="fa-solid fa-spinner animate-spin"></i>
				<span>{Strings.SOUVENIR_MINT_PENDING}</span>
			{:else}
				<span>{Strings.SOUVENIR_MINT_BUTTON}</span>
			{/if}
		</Button>

		{#if mintProgress.stage === 'pending-tx' && mintProgress.pendingTxUrl !== null}
			<div class="flex justify-center">
				<Button
					href={mintProgress.pendingTxUrl.href}
					rel="external noopener noreferrer"
					target="_blank"
					variant="link"
					size="sm"
					class="h-auto p-0 text-xs text-heading underline"
				>
					<span>{Strings.SOUVENIR_VIEW_TX_ON_ETHERSCAN}</span>
				</Button>
			</div>
		{/if}
	</div>
{/snippet}

{#snippet errorBanner(message: string)}
	<div
		role="alert"
		class="flex items-start justify-between gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
	>
		<div class="flex items-start gap-2">
			<i class="fa-solid fa-circle-exclamation mt-0.5 shrink-0"></i>
			<span>{message}</span>
		</div>
		<button
			type="button"
			aria-label={Strings.CLOSE_DIALOG}
			class="shrink-0 opacity-75 hover:opacity-100"
			onclick={() => {
				dismissedError = activeStoreError;
			}}
		>
			<i class="fa-solid fa-xmark"></i>
		</button>
	</div>
{/snippet}

{#snippet escapeHatchHint()}
	<div class="border-t border-border pt-4 text-sm text-muted-foreground">
		<MarkdownRenderer
			content={Strings.SOUVENIR_ESCAPE_HATCH_HINT({
				etherscanWriteUrl: Links.SOUVENIR_ETHERSCAN_WRITE,
			})}
		/>
	</div>
{/snippet}
