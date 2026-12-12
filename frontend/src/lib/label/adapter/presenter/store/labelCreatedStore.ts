import { LabelViewModel } from '#lib/label/adapter/presenter/viewModel/labelViewModel.ts';
import type { CreateLabelParams } from '#lib/label/application/port/labelRepository.ts';
import type { CreateLabelUseCase } from '#lib/label/application/useCase/createLabelUseCase.ts';
import { BaseActionStore } from '#lib/shared/adapter/presenter/baseActionStore.ts';

export class LabelCreatedStore extends BaseActionStore<LabelViewModel, CreateLabelParams> {
	constructor(private readonly createLabelUseCase: CreateLabelUseCase) {
		super();
	}

	protected async execute(params: CreateLabelParams): Promise<LabelViewModel> {
		const label = await this.createLabelUseCase.execute(params);

		return LabelViewModel.fromEntity(label);
	}
}
