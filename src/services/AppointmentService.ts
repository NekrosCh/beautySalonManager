import { useHttp } from "../hooks/http.hook";
import hasRequiredFields from "../utils/hasRequiredFields";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import {
	ActiveAppointment,
	IAppointment,
} from "../shared/interfaces/appointment.interface";
import { TypePeople } from "../components/customersList/CustomersList";
import { ICustomer } from "../shared/interfaces/customer.interface";
import { ISpecialist } from "../shared/interfaces/specialist.interface";

dayjs.extend(customParseFormat);

const requiredFields = ["id", "date", "name", "service", "phone", "canceled"];

const useAppointmentService = () => {
	const { loadingStatus, request } = useHttp();
	const _apiBase = "http://localhost:3001/appointments";

	const getAllAppointments = async (): Promise<IAppointment[]> => {
		const res = await request({ url: _apiBase });
		if (
			res.every((item: IAppointment) => hasRequiredFields(item, requiredFields))
		) {
			return res.sort(function (a: IAppointment, b: IAppointment) {
				return new Date(a.date).getTime() - new Date(b.date).getTime();
			});
		} else {
			throw new Error("Data doesnt have all the fields");
		}
	};

	// const getAllActiveAppointmens = async (): Promise<IAppointment[]> => {
	// 	const res = await request({ url: _apiBase });
	// 	if (
	// 		res.every((item: IAppointment) => hasRequiredFields(item, requiredFields))
	// 	) {
	// 		return res.filter((item: IAppointment) => item.canceled === true);
	// 	} else {
	// 		throw new Error("Data doesnt have all the fields");
	// 	}
	// };
	const getAllActiveAppointmens = async (): Promise<ActiveAppointment[]> => {
		const base = await getAllAppointments();
		const transformed: ActiveAppointment[] = base
			.filter((item) => {
				return !item.canceled && dayjs(item.date).diff(undefined, "m") > 0;
			})
			.map((item) => {
				return {
					id: item.id,
					date: item.date,
					name: item.name,
					service: item.service,
					phone: item.phone,
				};
			});
		return transformed;
	};

	const getMostPopularSpecialist = async (
		customersId: string | number
	): Promise<string> => {
		const allAppointmentCustomer = (await getAllAppointments()).filter(
			(item) =>
				item.phone.replace(/\D/g, "").toString() === customersId.toString()
		);
		const specialistCount = new Map<
			string,
			{ name: string; id: string | number; count: number }
		>();

		allAppointmentCustomer.forEach((item) => {
			const key = item.service.specialist.id.toString();
			if (specialistCount.has(key)) {
				const specialistData = specialistCount.get(key)!;
				specialistData.count++;
			} else {
				specialistCount.set(key, {
					name: item.service.specialist.name,
					id: item.service.specialist.id,
					count: 1,
				});
			}
		});

		console.log(specialistCount);
		let mostPopularSpecialist: string | null = null;
		let maxCount: number = 0;

		for (const [speciliast, count] of specialistCount) {
			if (count.count > maxCount) {
				maxCount = count.count;
				mostPopularSpecialist = count.name;
			}
		}

		return mostPopularSpecialist || "Not Specialist";
	};

	const patchCanceledAppointmens = async (
		id: number | string
	): Promise<any> => {
		return await request({
			url: `${_apiBase}/${id}`,
			method: "PATCH",
			body: JSON.stringify({ canceled: true }),
		});
	};

	const createNewAppointmen = async (body: IAppointment) => {
		const id = new Date().getTime();
		body["id"] = id;
		body["date"] = dayjs(body.date, "DD/MM/YYYY HH:mm").format(
			"YYYY-MM-DDTHH:mm"
		);

		return await request({
			url: _apiBase,
			method: "POST",
			body: JSON.stringify(body),
		});
	};

	const addOldCustomerServices = async (id: string | number) => {
		const allServices = (await getAllAppointments())
			.filter(
				(item) => item.phone.replace(/\D/g, "").toString() === id.toString()
			)
			.map((item) => item.service.name);
		if (allServices) {
			return Array.from(new Set(allServices));
		} else {
			return [];
		}
	};

	const changeDataPersonalInAppointment = async (
		oldId: string | undefined,
		body: ICustomer | ISpecialist,
		type: TypePeople
	) => {
		const base = await getAllAppointments();
		const filtredData = base.filter((item) => {
			if (type === "customers") {
				return item.phone.replace(/\D/g, "") === oldId;
			} else {
				return item.service.specialist.id.toString() === oldId?.toString();
			}
		});
		console.log(filtredData);
		const updateAppointment = filtredData.map((item) => {
			if (type === "customers") {
				console.log(`Выполняется ${type}`);
				return request({
					url: `${_apiBase}/${item.id}`,
					method: "PATCH",
					body: JSON.stringify({
						...item,
						name: body.name,
						phone: body.phone,
					}),
				});
			} else {
				console.log(`Выполняется ${type}`);
				return request({
					url: `${_apiBase}/${item.id}`,
					method: "PATCH",
					body: JSON.stringify({
						...item,
						service: {
							...item.service,
							specialist: {
								name: body.name,
								id: body.id,
							},
						},
					}),
				});
			}
		});
		return await Promise.all(updateAppointment);
	};

	return {
		loadingStatus,
		getAllAppointments,
		getAllActiveAppointmens,
		patchCanceledAppointmens,
		createNewAppointmen,
		changeDataPersonalInAppointment,
		addOldCustomerServices,
		getMostPopularSpecialist,
	};
};

export default useAppointmentService;
