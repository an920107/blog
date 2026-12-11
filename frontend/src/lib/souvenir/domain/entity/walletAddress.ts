export type HexAddress = `0x${string}`;

export class WalletAddress {
	readonly value: HexAddress;

	constructor(value: HexAddress) {
		this.value = value;
	}

	equals(other: WalletAddress): boolean {
		return this.value.toLowerCase() === other.value.toLowerCase();
	}
}
