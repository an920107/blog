import type { User } from '#lib/auth/domain/entity/user.ts';

export interface AuthRepository {
	getCurrentUser(): Promise<User | null>;
}
