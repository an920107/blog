import type { PostRepository } from '#lib/post/application/port/postRepository.ts';
import type { Post } from '#lib/post/domain/entity/post.ts';

export class GetRelatedPostsUseCase {
	constructor(private readonly postRepository: PostRepository) {}

	execute(id: string | number, limit?: number): Promise<Post[]> {
		return this.postRepository.getRelatedPosts(id, limit);
	}
}
