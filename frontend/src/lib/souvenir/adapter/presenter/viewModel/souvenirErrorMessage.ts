import { SouvenirError, SouvenirErrorCode } from '#lib/souvenir/domain/error/souvenirError.ts';
import { Strings } from '#lib/strings.ts';

export function formatSouvenirError(error: unknown): string {
	if (!(error instanceof SouvenirError)) {
		return Strings.SOUVENIR_ERROR_UNKNOWN;
	}

	switch (error.code) {
		case SouvenirErrorCode.NoWalletAvailable:
			return Strings.SOUVENIR_NO_WALLET_DETECTED;
		case SouvenirErrorCode.WrongNetwork:
			return Strings.SOUVENIR_WRONG_NETWORK_TITLE;
		case SouvenirErrorCode.UserRejected:
			return Strings.SOUVENIR_ERROR_USER_REJECTED;
		case SouvenirErrorCode.AlreadyClaimed:
			return Strings.SOUVENIR_ERROR_ALREADY_CLAIMED;
		case SouvenirErrorCode.MintPaused:
			return Strings.SOUVENIR_ERROR_MINT_PAUSED;
		case SouvenirErrorCode.InsufficientFunds:
			return Strings.SOUVENIR_ERROR_INSUFFICIENT_FUNDS;
		case SouvenirErrorCode.WalletNotConnected:
		case SouvenirErrorCode.TransactionReverted:
		case SouvenirErrorCode.Unexpected:
			return Strings.SOUVENIR_ERROR_UNKNOWN;
	}
}
