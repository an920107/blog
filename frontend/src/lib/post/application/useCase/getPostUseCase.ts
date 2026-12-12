import type { PostRepository } from '#lib/post/application/port/postRepository.ts';
import type { Post } from '#lib/post/domain/entity/post.ts';

export class GetPostUseCase {
	constructor(private readonly postRepository: PostRepository) {}

	execute(id: string | number): Promise<Post | null> {
		return this.postRepository.getPost(id);
	}
}
