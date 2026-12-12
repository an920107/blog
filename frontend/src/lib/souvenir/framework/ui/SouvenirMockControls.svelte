<script lang="ts">
	import { getContext } from 'svelte';
	import { get } from 'svelte/store';

	import { Button } from '#lib/shared/framework/components/ui/button/index.ts';
	import { EligibilityCheckedStore } from '#lib/souvenir/adapter/presenter/store/eligibilityCheckedStore.ts';
	import { NetworkSwitchedStore } from '#lib/souvenir/adapter/presenter/store/networkSwitchedStore.ts';
	import { SouvenirMintedStore } from '#lib/souvenir/adapter/presenter/store/souvenirMintedStore.ts';
	import { WalletConnectedStore } from '#lib/souvenir/adapter/presenter/store/walletConnectedStore.ts';
	import { WalletsDiscoveredStore } from '#lib/souvenir/adapter/presenter/store/walletsDiscoveredStore.ts';
	import type { WalletConnectionViewModel } from '#lib/souvenir/adapter/presenter/viewModel/walletConnectionViewModel.ts';
	import type {
		MockEligibilityMode,
		MockMintMode,
		MockSouvenirScenario,
	} from '#lib/souvenir/framework/mock/mockSouvenirScenario.ts';
	import { Strings } from '#lib/strings.ts';

	type PresetId =
		| 'disconnected'
		| 'no-wallet'
		| 'wrong-network'
		| 'checking'
		| 'ready'
		| 'paused'
		| 'already-claimed'
		| 'simulating'
		| 'confirming'
		| 'pending'
		| 'success'
		| 'error-funds';

	interface PresetButton {
		id: PresetId;
		label: string;
	}

	const MOCK_PRIMARY_WALLET_ID = 'mock-rabby';
	const MAINNET_CHAIN_ID = 1;
	const WRONG_CHAIN_ID = 11155111;

	const PRESETS: readonly PresetButton[] = [
		{ id: 'disconnected', label: Strings.SOUVENIR_MOCK_PRESET_DISCONNECTED },
		{ id: 'no-wallet', label: Strings.SOUVENIR_MOCK_PRESET_NO_WALLET },
		{ id: 'wrong-network', label: Strings.SOUVENIR_MOCK_PRESET_WRONG_NETWORK },
		{ id: 'checking', label: Strings.SOUVENIR_MOCK_PRESET_CHECKING },
		{ id: 'ready', label: Strings.SOUVENIR_MOCK_PRESET_READY },
		{ id: 'paused', label: Strings.SOUVENIR_MOCK_PRESET_PAUSED },
		{ id: 'already-claimed', label: Strings.SOUVENIR_MOCK_PRESET_ALREADY_CLAIMED },
		{ id: 'simulating', label: Strings.SOUVENIR_MOCK_PRESET_SIMULATING },
		{ id: 'confirming', label: Strings.SOUVENIR_MOCK_PRESET_CONFIRMING },
		{ id: 'pending', label: Strings.SOUVENIR_MOCK_PRESET_PENDING },
		{ id: 'success', label: Strings.SOUVENIR_MOCK_PRESET_SUCCESS },
		{ id: 'error-funds', label: Strings.SOUVENIR_MOCK_PRESET_ERROR_FUNDS },
	];

	const { scenario }: { scenario: MockSouvenirScenario } = $props();

	const walletsDiscoveredStore = getContext<WalletsDiscoveredStore>(WalletsDiscoveredStore.name);
	const walletConnectedStore = getContext<WalletConnectedStore>(WalletConnectedStore.name);
	const networkSwitchedStore = getContext<NetworkSwitchedStore>(NetworkSwitchedStore.name);
	const eligibilityCheckedStore = getContext<EligibilityCheckedStore>(EligibilityCheckedStore.name);
	const souvenirMintedStore = getContext<SouvenirMintedStore>(SouvenirMintedStore.name);

	let activePreset = $state<PresetId | null>(null);

	function resetTransientStores(): void {
		souvenirMintedStore.reset();
		networkSwitchedStore.reset();
		eligibilityCheckedStore.reset();
	}

	async function ensureConnected(targetChainId: number): Promise<WalletConnectionViewModel | null> {
		const walletState = get(walletConnectedStore);
		if (walletState.data && !walletState.isError() && walletState.data.chainId === targetChainId) {
			await walletsDiscoveredStore.trigger();
			return walletState.data;
		}

		walletConnectedStore.disconnect();
		const connected = await walletConnectedStore.trigger(MOCK_PRIMARY_WALLET_ID);
		await walletsDiscoveredStore.trigger();
		return connected.data;
	}

	async function applyEligibilityPreset(mode: MockEligibilityMode): Promise<void> {
		resetTransientStores();
		scenario.configure({
			walletMode: 'available',
			chainId: MAINNET_CHAIN_ID,
			eligibilityMode: mode,
			mintMode: 'success',
		});

		const connection = await ensureConnected(MAINNET_CHAIN_ID);
		if (!connection) {
			return;
		}

		if (mode === 'checking') {
			void eligibilityCheckedStore.trigger(connection.toEntity());
			return;
		}

		await eligibilityCheckedStore.trigger(connection.toEntity());
	}

	async function applyMintPreset(mode: MockMintMode): Promise<void> {
		souvenirMintedStore.reset();
		networkSwitchedStore.reset();
		scenario.configure({
			walletMode: 'available',
			chainId: MAINNET_CHAIN_ID,
			eligibilityMode: 'ready',
			mintMode: mode,
		});

		const connection = await ensureConnected(MAINNET_CHAIN_ID);
		if (!connection) {
			return;
		}

		await eligibilityCheckedStore.trigger(connection.toEntity());
		void souvenirMintedStore.trigger(connection.toEntity());
	}

	async function handlePresetClick(presetId: PresetId): Promise<void> {
		activePreset = presetId;

		switch (presetId) {
			case 'disconnected':
				scenario.configure({
					walletMode: 'available',
					chainId: MAINNET_CHAIN_ID,
					eligibilityMode: 'ready',
					mintMode: 'success',
				});
				resetTransientStores();
				walletConnectedStore.disconnect();
				await walletsDiscoveredStore.trigger();
				return;

			case 'no-wallet':
				scenario.configure({
					walletMode: 'empty',
					chainId: MAINNET_CHAIN_ID,
					eligibilityMode: 'ready',
					mintMode: 'success',
				});
				resetTransientStores();
				walletConnectedStore.disconnect();
				await walletsDiscoveredStore.trigger();
				await walletConnectedStore.trigger(MOCK_PRIMARY_WALLET_ID);
				return;

			case 'wrong-network':
				scenario.configure({
					walletMode: 'available',
					chainId: WRONG_CHAIN_ID,
					eligibilityMode: 'ready',
					mintMode: 'success',
				});
				resetTransientStores();
				walletConnectedStore.disconnect();
				await walletConnectedStore.trigger(MOCK_PRIMARY_WALLET_ID);
				await walletsDiscoveredStore.trigger();
				return;

			case 'checking':
			case 'ready':
			case 'paused':
			case 'already-claimed':
				await applyEligibilityPreset(presetId);
				return;

			case 'simulating':
			case 'confirming':
			case 'pending':
			case 'success':
			case 'error-funds':
				await applyMintPreset(presetId);
				return;
		}
	}
</script>

<div
	class="flex flex-col gap-2.5 rounded-2xl border border-dashed border-border-strong bg-muted/40 p-4"
>
	<div
		class="flex items-center gap-2 text-xs font-semibold tracking-wider text-muted-foreground uppercase"
	>
		<i class="fa-solid fa-flask text-brand-accent"></i>
		<span>{Strings.SOUVENIR_MOCK_TOOLBAR_LABEL}</span>
	</div>
	<div class="flex flex-wrap gap-1.5">
		{#each PRESETS as preset (preset.id)}
			<Button
				variant={activePreset === preset.id ? 'secondary' : 'outline'}
				size="sm"
				class="h-7 px-2.5 text-xs"
				onclick={() => void handlePresetClick(preset.id)}
			>
				{preset.label}
			</Button>
		{/each}
	</div>
</div>
