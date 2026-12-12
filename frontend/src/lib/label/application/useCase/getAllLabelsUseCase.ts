import type { LabelRepository } from '#lib/label/application/port/labelRepository.ts';
import type { Label } from '#lib/label/domain/entity/label.ts';

export class GetAllLabelsUseCase {
	constructor(private readonly labelRepository: LabelRepository) {}

	async execute(): Promise<Label[]> {
		return this.labelRepository.getAllLabels();
	}
}
