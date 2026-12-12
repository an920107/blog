import { LabelViewModel } from '#lib/label/adapter/presenter/viewModel/labelViewModel.ts';
import type { GetLabelUseCase } from '#lib/label/application/useCase/getLabelUseCase.ts';
import { BaseActionStore } from '#lib/shared/adapter/presenter/baseActionStore.ts';
import { Strings } from '#lib/strings.ts';

export class LabelLoadedStore extends BaseActionStore<LabelViewModel, number> {
	protected readonly notFoundMessage = Strings.LABEL_NOT_FOUND;

	constructor(
		private readonly getLabelUseCase: GetLabelUseCase,
		initialData?: LabelViewModel
	) {
		super(initialData ?? null);
	}

	protected async execute(id: number): Promise<LabelViewModel | null> {
		const label = await this.getLabelUseCase.execute(id);

		return label ? LabelViewModel.fromEntity(label) : null;
	}
}
