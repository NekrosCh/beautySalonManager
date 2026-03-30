import hasRequiredFields from "../utils/hasRequiredFields";
import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import {
	IAppointment,
	IAppointmentCreate,
} from "../shared/interfaces/appointment.interface";
import { supabase } from "../libs/supabase/client";
import { normalaizeData } from "../utils/normalizeData";

dayjs.extend(customParseFormat);

const requiredFields = [
	"id",
	"date",
	"customers",
	"services",
	"specialists",
	"canceled",
];

const useAppointmentService = () => {
	const getAllAppointments = async (): Promise<IAppointment[]> => {
		try {
			const { data, error } = await supabase
				.from("appointments")
				.select(
					`id, date, canceled, customers (id, name, phone), specialists (id, name), services(id, name)`,
				)
				.order("date", { ascending: true });
			console.log(data);
			if (error) {
				throw new Error("Полученные данные не соответствуют требованиям");
			}
			if (
				data &&
				data.every((item) => hasRequiredFields(item, requiredFields)) &&
				data.length !== 0
			) {
				return data.map((item) => ({
					...item,
					customers: normalaizeData(item.customers),
					specialists: normalaizeData(item.specialists),
					services: normalaizeData(item.services),
				}));
			} else {
				throw new Error("Полученные данные не соответствуют требованиям");
			}
		} catch (error) {
			throw new Error(`Ошибка получения данных: ${error}`);
		}
	};

	const getAllActiveAppointmens = async (): Promise<IAppointment[]> => {
		const base = await getAllAppointments();
		const transformed: IAppointment[] = base.filter((item) => {
			return !item.canceled && dayjs(item.date).diff(undefined, "m") > 0;
		});
		return transformed;
	};

	const getPersonalAppointments = async (
		id: string | undefined,
		type: string | undefined,
	) => {
		try {
			const filtredId = type === "customers" ? "customer_id" : "specialist_id";
			const { data, error } = await supabase
				.from("appointments")
				.select(
					"id, date, canceled, customers (id, name, phone), specialists (id, name), services (id, name)",
				)
				.eq(filtredId, Number(id))
				.order("date", { ascending: true });
			if (error) {
				console.log(`Ошибка получения данных: ${error}`);
				throw new Error(`Ошибка получения данных: ${error}`);
			}

			return data.map((item) => ({
				...item,
				customers: normalaizeData(item.customers),
				specialists: normalaizeData(item.specialists),
				services: normalaizeData(item.services),
			}));
		} catch (error) {
			throw new Error(`Ошибка получения данных: ${error}`);
		}
	};

	const getMostPopularSpecialist = async (
		customersId: string | number,
	): Promise<string> => {
		const { data: allAppointmentCustomer, error } = await supabase
			.from("appointments")
			.select(`specialist_id, specialists (name, id)`)
			.eq("customer_id", customersId);
		console.log(
			`Функция самого популярного специалиста возвращает ${allAppointmentCustomer}`,
		);
		console.log(allAppointmentCustomer);
		if (
			error ||
			!allAppointmentCustomer ||
			allAppointmentCustomer.length === 0
		) {
			console.log(error);
			return "Not Specialist";
		}

		const specialistCount = new Map<
			string,
			{ name: string; id: string | number; count: number }
		>();

		allAppointmentCustomer.forEach((item) => {
			const key = item.specialist_id.toString();
			if (specialistCount.has(key)) {
				const specialistData = specialistCount.get(key)!;
				specialistData.count++;
			} else {
				specialistCount.set(key, {
					name: normalaizeData(item.specialists)[0].name,
					id: item.specialist_id,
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
				console.log(speciliast);
			}
		}

		return mostPopularSpecialist || "Not Specialist";
	};

	const updateAppointemens = async (
		id: number,
		updates: Partial<IAppointment>,
	) => {
		const { data, error } = await supabase
			.from("appointments")
			.update(updates)
			.eq("id", id)
			.select()
			.single();

		if (error) {
			console.log("Обновление данных не удалось");
			return null;
		}
		return data;
	};

	const patchCanceledAppointmens = async (id: number): Promise<any> => {
		return await updateAppointemens(id, { canceled: true });
	};

	const createNewAppointmen = async (
		body: IAppointmentCreate,
	): Promise<IAppointmentCreate | null> => {
		const id = new Date().getTime();
		body["id"] = id;
		body["date"] = dayjs(body.date, "DD/MM/YYYY HH:mm").format(
			"YYYY-MM-DDTHH:mm",
		);
		const { data, error } = await supabase
			.from("appointments")
			.insert([body])
			.select()
			.single();

		if (error) {
			console.log(`Создать заказ: ${body.id} не удалось.`);
			return null;
		}
		return data;
	};

	return {
		getAllAppointments,
		getAllActiveAppointmens,
		patchCanceledAppointmens,
		createNewAppointmen,
		getPersonalAppointments,
		getMostPopularSpecialist,
	};
};

export default useAppointmentService;
