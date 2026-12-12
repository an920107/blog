import { SouvenirEligibility } from '#lib/souvenir/domain/entity/souvenirEligibility.ts';

export class SouvenirEligibilityDto {
	readonly mintActive: boolean;
	readonly hasClaimedCurrent: boolean;
	readonly hasClaimedLegacy: boolean;

	constructor(props: {
		mintActive: boolean;
		hasClaimedCurrent: boolean;
		hasClaimedLegacy: boolean;
	}) {
		this.mintActive = props.mintActive;
		this.hasClaimedCurrent = props.hasClaimedCurrent;
		this.hasClaimedLegacy = props.hasClaimedLegacy;
	}

	toEntity(): SouvenirEligibility {
		return new SouvenirEligibility({
			mintActive: this.mintActive,
			hasClaimedCurrent: this.hasClaimedCurrent,
			hasClaimedLegacy: this.hasClaimedLegacy,
		});
	}
}
