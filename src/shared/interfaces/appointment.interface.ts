// export interface IAppointment {
// 	id: number;
// 	date: string;
// 	name: string;
// 	service: {
// 		name: string;
// 		specialist: {
// 			name: string;
// 			id: string | number;
// 		};
// 	};
// 	phone: string;
// 	canceled: boolean;
// }

export interface IFormDataAppointment {
	id: number;
	name: string;
	phone: string;
	date: string;
	service_id: number;
	specialist_id: number;
}

export interface IAppointmentCreate {
	canceled: boolean;
	customer_id: number;
	date: string;
	id: number;
	notes: null | string;
	service_id: number;
	specialist_id: number;
}

export interface IAppointment {
	id: number;
	date: string;
	customers: {
		id: number;
		name: string;
		phone: string;
	}[];
	services: {
		id: number;
		name: string;
	}[];
	specialists: {
		id: number;
		name: string;
	}[];
	canceled: boolean;
}

export type ActiveAppointment = Omit<IAppointment, "canceled">;
