import type { ImageRepository } from '#lib/image/application/port/imageRepository.ts';
import type { ImageInfo } from '#lib/image/domain/entity/imageInfo.ts';

export class ListImagesUseCase {
	constructor(private readonly imageRepository: ImageRepository) {}

	async execute(): Promise<ImageInfo[]> {
		return await this.imageRepository.listImages();
	}
}
