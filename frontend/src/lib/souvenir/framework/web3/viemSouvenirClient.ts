import { createPublicClient, createWalletClient, custom, decodeEventLog } from 'viem';
import { mainnet } from 'viem/chains';

import { MintReceiptDto } from '#lib/souvenir/adapter/gateway/dto/mintReceiptDto.ts';
import { SouvenirEligibilityDto } from '#lib/souvenir/adapter/gateway/dto/souvenirEligibilityDto.ts';
import type { MintProgressObserver } from '#lib/souvenir/application/port/souvenirContractRepository.ts';
import type { SouvenirContractSpec } from '#lib/souvenir/domain/entity/souvenirContractSpec.ts';
import type { HexAddress } from '#lib/souvenir/domain/entity/walletAddress.ts';
import { SouvenirError, SouvenirErrorCode } from '#lib/souvenir/domain/error/souvenirError.ts';
import type { Eip1193Provider } from '#lib/souvenir/framework/web3/eip1193.ts';
import { SOUVENIR_EXTENSION_ABI } from '#lib/souvenir/framework/web3/souvenirAbi.ts';
import { mapViemError } from '#lib/souvenir/framework/web3/viemErrorMapper.ts';

export async function readEligibilityWithViem(
	provider: Eip1193Provider,
	spec: SouvenirContractSpec,
	address: HexAddress
): Promise<SouvenirEligibilityDto> {
	const publicClient = createPublicClient({
		chain: mainnet,
		transport: custom(provider),
	});

	try {
		const [mintActive, hasClaimedCurrent, hasClaimedLegacy] = await Promise.all([
			publicClient.readContract({
				address: spec.extensionAddress.value,
				abi: SOUVENIR_EXTENSION_ABI,
				functionName: 'mintActive',
			}),
			publicClient.readContract({
				address: spec.extensionAddress.value,
				abi: SOUVENIR_EXTENSION_ABI,
				functionName: 'hasClaimed',
				args: [address],
			}),
			publicClient
				.readContract({
					address: spec.legacyExtensionAddress.value,
					abi: SOUVENIR_EXTENSION_ABI,
					functionName: 'hasClaimed',
					args: [address],
				})
				.catch(() => false),
		]);

		return new SouvenirEligibilityDto({
			mintActive,
			hasClaimedCurrent,
			hasClaimedLegacy,
		});
	} catch (error) {
		throw mapViemError(error);
	}
}

export async function mintWithViem(
	provider: Eip1193Provider,
	spec: SouvenirContractSpec,
	address: HexAddress,
	observer?: MintProgressObserver
): Promise<MintReceiptDto> {
	const transport = custom(provider);
	const publicClient = createPublicClient({
		chain: mainnet,
		transport,
	});
	const walletClient = createWalletClient({
		account: address,
		chain: mainnet,
		transport,
	});

	try {
		const { request } = await publicClient.simulateContract({
			address: spec.extensionAddress.value,
			abi: SOUVENIR_EXTENSION_ABI,
			functionName: 'mint',
			account: address,
		});

		observer?.onConfirmingWallet?.();
		const txHash = await walletClient.writeContract(request);
		observer?.onTransactionSubmitted?.(txHash);

		const receipt = await publicClient.waitForTransactionReceipt({ hash: txHash });
		if (receipt.status === 'reverted') {
			throw new SouvenirError(SouvenirErrorCode.TransactionReverted);
		}

		let tokenId: bigint | null = null;
		const targetAddress = spec.extensionAddress.value.toLowerCase();

		for (const log of receipt.logs) {
			if (log.address.toLowerCase() !== targetAddress) {
				continue;
			}
			try {
				const decoded = decodeEventLog({
					abi: SOUVENIR_EXTENSION_ABI,
					data: log.data,
					topics: log.topics,
				});
				if (decoded.eventName === 'Claimed') {
					tokenId = decoded.args.tokenId;
					break;
				}
			} catch {
				// Ignore unrelated logs emitted in the same transaction
			}
		}

		return new MintReceiptDto({ txHash, tokenId });
	} catch (error) {
		throw mapViemError(error);
	}
}
