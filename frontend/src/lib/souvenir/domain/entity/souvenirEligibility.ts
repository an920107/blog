export class SouvenirEligibility {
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

	get hasClaimed(): boolean {
		return this.hasClaimedCurrent || this.hasClaimedLegacy;
	}

	get canMint(): boolean {
		return this.mintActive && !this.hasClaimed;
	}

	markClaimed(): SouvenirEligibility {
		return new SouvenirEligibility({
			mintActive: this.mintActive,
			hasClaimedCurrent: true,
			hasClaimedLegacy: this.hasClaimedLegacy,
		});
	}
}
