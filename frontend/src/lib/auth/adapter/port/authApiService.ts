import type { UserResponseDto } from '#lib/auth/adapter/gateway/dto/userResponseDto.ts';

export interface AuthApiService {
	getCurrentUser(): Promise<UserResponseDto | null>;
}
