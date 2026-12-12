import { MintReceiptDto } from '#lib/souvenir/adapter/gateway/dto/mintReceiptDto.ts';
import { SouvenirEligibilityDto } from '#lib/souvenir/adapter/gateway/dto/souvenirEligibilityDto.ts';
import type { SouvenirContractService } from '#lib/souvenir/adapter/port/souvenirContractService.ts';
import type { MintProgressObserver } from '#lib/souvenir/application/port/souvenirContractRepository.ts';
import type { HexAddress } from '#lib/souvenir/domain/entity/walletAddress.ts';
import { SouvenirError, SouvenirErrorCode } from '#lib/souvenir/domain/error/souvenirError.ts';
import type { MockSouvenirScenario } from '#lib/souvenir/framework/mock/mockSouvenirScenario.ts';

const MOCK_TX_HASH: HexAddress =
	'0xabcdefabcdefabcdefabcdefabcdefabcdefabcdefabcdefabcdefabcdefabcd';
const MOCK_TOKEN_ID = 42n;

function waitForever(): Promise<never> {
	return new Promise<never>(() => {});
}

/**
 * In-memory contract service for `USE_MOCK_API` development previews, allowing
 * every eligibility, mint progress, and error state to be inspected safely.
 */
export class MockSouvenirContractServiceImpl implements SouvenirContractService {
	constructor(private readonly scenario: MockSouvenirScenario) {}

	async readEligibility(): Promise<SouvenirEligibilityDto> {
		if (this.scenario.eligibilityMode === 'checking') {
			return waitForever();
		}

		await this.waitDelay();

		switch (this.scenario.eligibilityMode) {
			case 'paused':
				return new SouvenirEligibilityDto({
					mintActive: false,
					hasClaimedCurrent: false,
					hasClaimedLegacy: false,
				});
			case 'already-claimed':
				return new SouvenirEligibilityDto({
					mintActive: true,
					hasClaimedCurrent: true,
					hasClaimedLegacy: false,
				});
			case 'ready':
				return new SouvenirEligibilityDto({
					mintActive: true,
					hasClaimedCurrent: false,
					hasClaimedLegacy: false,
				});
		}
	}

	async mint(_address: HexAddress, observer?: MintProgressObserver): Promise<MintReceiptDto> {
		if (this.scenario.mintMode === 'simulating') {
			return waitForever();
		}

		await this.waitDelay();
		observer?.onConfirmingWallet?.();

		if (this.scenario.mintMode === 'confirming') {
			return waitForever();
		}

		if (this.scenario.mintMode === 'error-funds') {
			throw new SouvenirError(SouvenirErrorCode.InsufficientFunds);
		}

		await this.waitDelay();
		observer?.onTransactionSubmitted?.(MOCK_TX_HASH);

		if (this.scenario.mintMode === 'pending') {
			return waitForever();
		}

		await this.waitDelay();
		return new MintReceiptDto({
			txHash: MOCK_TX_HASH,
			tokenId: MOCK_TOKEN_ID,
		});
	}

	private waitDelay(): Promise<void> {
		if (this.scenario.actionDelayMs <= 0) {
			return Promise.resolve();
		}
		return new Promise((resolve) => setTimeout(resolve, this.scenario.actionDelayMs));
	}
}
