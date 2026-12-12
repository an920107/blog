import type { WalletOption } from '#lib/souvenir/domain/entity/walletOption.ts';

export class WalletOptionViewModel {
	readonly id: string;
	readonly name: string;
	readonly safeIconUri: string | null;

	private constructor(props: { id: string; name: string; safeIconUri: string | null }) {
		this.id = props.id;
		this.name = props.name;
		this.safeIconUri = props.safeIconUri;
	}

	static fromEntity(option: WalletOption): WalletOptionViewModel {
		return new WalletOptionViewModel({
			id: option.id,
			name: option.name,
			safeIconUri: option.iconUri.startsWith('data:image/') ? option.iconUri : null,
		});
	}
}
