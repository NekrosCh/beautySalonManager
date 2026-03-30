import { IServices } from "./services.interface";

export interface ISpecialist {
	id: number | string;
	name: string;
	services: IServices[];
	phone: string;
	avatar_url: string;
	is_delete: boolean;
}

export type SpecialistCreate = Omit<ISpecialist, "services">;
