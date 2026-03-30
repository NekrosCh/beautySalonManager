export interface IMaterial {
	id: string;
	name: string;
	quantity: number;
}

export interface IMaterialOrder {
	id: string;
	order: {
		material_id: string;
		quantity: number;
	}[];
}
