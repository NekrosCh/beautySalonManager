export interface IMaterial {
	id: string;
	name: string;
	quantity: number;
}

export interface IMaterialOrder {
	id: string;
	order: IMaterial[];
}
