import type { SouvenirEligibility } from '#lib/souvenir/domain/entity/souvenirEligibility.ts';

export type SouvenirEligibilityStatus = 'ready' | 'paused' | 'already-claimed';

export class SouvenirEligibilityViewModel {
	readonly status: SouvenirEligibilityStatus;

	private constructor(status: SouvenirEligibilityStatus) {
		this.status = status;
	}

	static fromEntity(eligibility: SouvenirEligibility): SouvenirEligibilityViewModel {
		if (!eligibility.mintActive) {
			return new SouvenirEligibilityViewModel('paused');
		}
		if (eligibility.hasClaimed) {
			return new SouvenirEligibilityViewModel('already-claimed');
		}
		return new SouvenirEligibilityViewModel('ready');
	}
}
