import { IServices } from "./services.interface";

export interface ICustomer {
	id: number | string;
	name: string;
	services: IServices[];
	phone: string;
	email: string;
	age: number | null;
	avatar_url: string;
	is_delete: boolean;
}

export type CustomerCreate = Omit<ICustomer, "services">;
