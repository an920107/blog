import type { PostRepository } from '$lib/post/application/port/postRepository';
import type { Post } from '$lib/post/domain/entity/post';

export class GetRelatedPostsUseCase {
	constructor(private readonly postRepository: PostRepository) {}

	execute(id: string | number, limit?: number): Promise<Post[]> {
		return this.postRepository.getRelatedPosts(id, limit);
	}
}
