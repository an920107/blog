import { UserResponseDto } from '#lib/auth/adapter/gateway/dto/userResponseDto.ts';
import type { AuthApiService } from '#lib/auth/adapter/port/authApiService.ts';
import { ApiClient } from '#lib/shared/framework/http/apiClient.ts';
import { HttpStatusCode } from '#lib/shared/framework/http/httpStatusCode.ts';

export class AuthApiServiceImpl implements AuthApiService {
	constructor(private readonly apiClient: ApiClient) {}

	getCurrentUser(): Promise<UserResponseDto | null> {
		return this.apiClient.getJsonOrNull('me', UserResponseDto.fromJson, [
			HttpStatusCode.UNAUTHORIZED,
		]);
	}
}
