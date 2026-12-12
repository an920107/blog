import type { ImageRepository } from '#lib/image/application/port/imageRepository.ts';
import type { ImageInfo } from '#lib/image/domain/entity/imageInfo.ts';

export class GetImageInfoUseCase {
	constructor(private readonly imageRepository: ImageRepository) {}

	async execute(id: number): Promise<ImageInfo> {
		return this.imageRepository.getImageInfo(id);
	}
}
