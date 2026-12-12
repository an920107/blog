import type { CreatePostRequestDto } from '#lib/post/adapter/gateway/dto/createPostRequestDto.ts';
import type { PostInfoResponseDto } from '#lib/post/adapter/gateway/dto/postInfoResponseDto.ts';
import type { PostListQueryDto } from '#lib/post/adapter/gateway/dto/postListQueryDto.ts';
import type { PostResponseDto } from '#lib/post/adapter/gateway/dto/postResponseDto.ts';
import type { RelatedPostsQueryDto } from '#lib/post/adapter/gateway/dto/relatedPostsQueryDto.ts';
import type { UpdatePostRequestDto } from '#lib/post/adapter/gateway/dto/updatePostRequestDto.ts';

export interface PostApiService {
	getAllPosts(searchParams: PostListQueryDto): Promise<PostInfoResponseDto[]>;
	getPost(id: string | number): Promise<PostResponseDto | null>;
	getRelatedPosts(
		id: string | number,
		searchParams: RelatedPostsQueryDto
	): Promise<PostResponseDto[]>;
	createPost(payload: CreatePostRequestDto): Promise<PostResponseDto>;
	updatePost(id: number, payload: UpdatePostRequestDto): Promise<PostResponseDto>;
}
