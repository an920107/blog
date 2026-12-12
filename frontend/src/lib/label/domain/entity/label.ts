import type { Color } from '#lib/label/domain/entity/color.ts';

export class Label {
	readonly id: number;
	readonly name: string;
	readonly color: Color;

	constructor(props: { id: number; name: string; color: Color }) {
		this.id = props.id;
		this.name = props.name;
		this.color = props.color;
	}
}
