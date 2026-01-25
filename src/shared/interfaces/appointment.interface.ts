export interface IAppointment {
	id: number;
	date: string;
	name: string;
	service: {
		name: string;
		specialist: {
			name: string;
			id: string | number;
		};
	};
	phone: string;
	canceled: boolean;
}

export type ActiveAppointment = Omit<IAppointment, "canceled">;
