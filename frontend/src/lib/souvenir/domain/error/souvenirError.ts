export enum SouvenirErrorCode {
	NoWalletAvailable = 'NO_WALLET_AVAILABLE',
	WalletNotConnected = 'WALLET_NOT_CONNECTED',
	WrongNetwork = 'WRONG_NETWORK',
	UserRejected = 'USER_REJECTED',
	AlreadyClaimed = 'ALREADY_CLAIMED',
	MintPaused = 'MINT_PAUSED',
	InsufficientFunds = 'INSUFFICIENT_FUNDS',
	TransactionReverted = 'TRANSACTION_REVERTED',
	Unexpected = 'UNEXPECTED',
}

export class SouvenirError extends Error {
	readonly code: SouvenirErrorCode;

	constructor(code: SouvenirErrorCode, message?: string, options?: ErrorOptions) {
		super(message ?? code, options);
		this.name = 'SouvenirError';
		this.code = code;
	}
}
