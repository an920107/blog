import type { CreatePostRequestDto } from '#lib/post/adapter/gateway/dto/createPostRequestDto.ts';
import { PostInfoResponseDto } from '#lib/post/adapter/gateway/dto/postInfoResponseDto.ts';
import type { PostListQueryDto } from '#lib/post/adapter/gateway/dto/postListQueryDto.ts';
import { PostResponseDto } from '#lib/post/adapter/gateway/dto/postResponseDto.ts';
import type { RelatedPostsQueryDto } from '#lib/post/adapter/gateway/dto/relatedPostsQueryDto.ts';
import type { UpdatePostRequestDto } from '#lib/post/adapter/gateway/dto/updatePostRequestDto.ts';
import type { PostApiService } from '#lib/post/adapter/port/postApiService.ts';
import { ApiClient } from '#lib/shared/framework/http/apiClient.ts';
import { HttpStatusCode } from '#lib/shared/framework/http/httpStatusCode.ts';

export class PostApiServiceImpl implements PostApiService {
	constructor(private readonly apiClient: ApiClient) {}

	getAllPosts(searchParams: PostListQueryDto): Promise<PostInfoResponseDto[]> {
		const query = searchParams.toSearchParams().toString();

		return this.apiClient.getJsonArray(
			query.length > 0 ? `post?${query}` : 'post',
			PostInfoResponseDto.fromJson
		);
	}

	getPost(id: string | number): Promise<PostResponseDto | null> {
		return this.apiClient.getJsonOrNull(`post/${id}`, PostResponseDto.fromJson, [
			HttpStatusCode.NOT_FOUND,
		]);
	}

	async getRelatedPosts(
		id: string | number,
		searchParams: RelatedPostsQueryDto
	): Promise<PostResponseDto[]> {
		const query = searchParams.toSearchParams().toString();
		const endpoint = query.length > 0 ? `post/${id}/related?${query}` : `post/${id}/related`;

		const result = await this.apiClient.getJsonOrNull(
			endpoint,
			(json) => {
				if (!Array.isArray(json)) {
					throw new Error(`Expected an array response from ${endpoint}`);
				}
				return json.map(PostResponseDto.fromJson);
			},
			[HttpStatusCode.NOT_FOUND]
		);

		return result ?? [];
	}

	createPost(payload: CreatePostRequestDto): Promise<PostResponseDto> {
		return this.apiClient.postJson('post', payload.toJson(), PostResponseDto.fromJson);
	}

	updatePost(id: number, payload: UpdatePostRequestDto): Promise<PostResponseDto> {
		return this.apiClient.putJson(`post/${id}`, payload.toJson(), PostResponseDto.fromJson);
	}
}
