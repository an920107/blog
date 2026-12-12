import { WalletOption } from '#lib/souvenir/domain/entity/walletOption.ts';

export class WalletOptionDto {
	readonly id: string;
	readonly name: string;
	readonly iconUri: string;
	readonly rdns: string;

	constructor(props: { id: string; name: string; iconUri: string; rdns: string }) {
		this.id = props.id;
		this.name = props.name;
		this.iconUri = props.iconUri;
		this.rdns = props.rdns;
	}

	toEntity(): WalletOption {
		return new WalletOption({
			id: this.id,
			name: this.name,
			iconUri: this.iconUri,
			rdns: this.rdns,
		});
	}
}
