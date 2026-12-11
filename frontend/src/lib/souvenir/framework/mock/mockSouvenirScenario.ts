export type MockWalletMode = 'available' | 'empty';

export type MockEligibilityMode = 'ready' | 'paused' | 'already-claimed' | 'checking';

export type MockMintMode = 'simulating' | 'confirming' | 'pending' | 'success' | 'error-funds';

export interface MockSouvenirScenarioConfig {
	walletMode?: MockWalletMode;
	chainId?: number;
	eligibilityMode?: MockEligibilityMode;
	mintMode?: MockMintMode;
	actionDelayMs?: number;
}

export class MockSouvenirScenario {
	walletMode: MockWalletMode = 'available';
	chainId = 1;
	eligibilityMode: MockEligibilityMode = 'ready';
	mintMode: MockMintMode = 'success';
	actionDelayMs = 100;

	configure(config: MockSouvenirScenarioConfig): void {
		if (config.walletMode !== undefined) {
			this.walletMode = config.walletMode;
		}
		if (config.chainId !== undefined) {
			this.chainId = config.chainId;
		}
		if (config.eligibilityMode !== undefined) {
			this.eligibilityMode = config.eligibilityMode;
		}
		if (config.mintMode !== undefined) {
			this.mintMode = config.mintMode;
		}
		if (config.actionDelayMs !== undefined) {
			this.actionDelayMs = config.actionDelayMs;
		}
	}
}
