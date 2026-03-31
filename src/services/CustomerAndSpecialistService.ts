import { TypePeople } from "../components/customersList/CustomersList";
import {
	CustomerCreate,
	ICustomer,
} from "../shared/interfaces/customer.interface";
import {
	IServices,
	ISelectOptional,
} from "../shared/interfaces/services.interface";
import {
	ISpecialist,
	SpecialistCreate,
} from "../shared/interfaces/specialist.interface";
import { supabase } from "../libs/supabase/client";
import { normalaizeData } from "../utils/normalizeData";

const useCustomerService = () => {
	const getCustomer = async (
		id: string | undefined | number,
	): Promise<ICustomer> => {
		const { data, error } = await supabase
			.from("customers")
			.select("*, appointments(services(*))")
			.eq("id", id)
			.eq("is_delete", false)
			.single();
		if (error) {
			console.log("Ошибка загрузки");
			throw new Error("Ошибка загрузки");
		}
		if (!data) {
			console.log("Пользователь не найден");
		}
		return {
			id: data.id,
			name: data.name,
			services: data.appointments.map((item: { services: IServices }) => ({
				id: item.services.id,
				name: item.services.name,
			})),
			phone: data.phone,
			email: data.email,
			age: data.age,
			avatar_url: data.avatar_url,
			is_delete: data.is_delete,
		};
	};
	const getPersonalByPhone = async (
		phone: string,
		type: string | undefined,
	): Promise<ICustomer[]> => {
		const { data, error } = await supabase
			.from(`${type}`)
			.select("*")
			.eq("phone", phone);
		if (error) {
			console.log("Ошибка загрузки");
			console.log(error);
			throw new Error("Ошибка загрузки");
		}

		return data;
	};

	const getCustomers = async (): Promise<ICustomer[]> => {
		const { data, error } = await supabase
			.from("customers")
			.select("*, appointments(services(*))")
			.eq("is_delete", false)
			.order("name", { ascending: true });

		if (error) {
			console.log("Ошибка загрузки");
			throw new Error("Ошибка загрузки");
		}

		if (data) {
			const customers: ICustomer[] = data.map((item) => {
				return {
					id: item.id,
					name: item.name,
					services: item.appointments.map((item: { services: IServices }) => ({
						id: item.services.id,
						name: item.services.name,
					})),
					phone: item.phone,
					email: item.email,
					age: item.age,
					avatar_url: item.avatar_url,
					is_delete: item.is_delete,
				};
			});
			return customers;
		}
		return [];
	};

	const createNewPersonal = async (
		body: CustomerCreate | SpecialistCreate,
		type: string | undefined,
	): Promise<ICustomer | ISpecialist> => {
		const { data, error } = (await supabase
			.from(`${type}`)
			.insert([body])
			.select()
			.single()) as { data: ICustomer | ISpecialist; error: any };
		if (error) {
			console.log(error);
			console.log("Произошла ошибка загрузки данных");
			throw error;
		}
		return data;
	};

	const getSpecialist = async (
		id: string | undefined | number,
	): Promise<ISpecialist> => {
		const { data, error } = await supabase
			.from("specialists")
			.select("*, specialist_services(services(*))")
			.eq("id", id)
			.eq("is_delete", false)
			.single();
		if (error) {
			console.log("Ошибка при загрузке специалистов");
			throw error;
		}
		console.log(data);
		return {
			id: data.id,
			name: data.name,
			services: data.specialist_services.map(
				(item: { services: IServices }) => ({
					id: item.services.id,
					name: item.services.name,
				}),
			),
			phone: data.phone,
			avatar_url: data.avatar_url,
			is_delete: data.is_delete,
		};
	};

	const getSpecialists = async (): Promise<ISpecialist[]> => {
		const { data, error } = await supabase
			.from("specialists")
			.select("*, specialist_services(services(*))")
			.eq("is_delete", false)
			.order("name", { ascending: true });
		if (error) {
			console.log("Ошибка при загрузке специалистов");
			throw new Error("Ошибка загрузки");
		}
		console.log(data);
		if (data) {
			const specialists: ISpecialist[] = data.map((item) => {
				return {
					id: item.id,
					name: item.name,
					services: item.specialist_services.map(
						(item: { services: IServices }) => ({
							id: item.services.id,
							name: item.services.name,
						}),
					),
					phone: item.phone,
					avatar_url: item.avatar_url,
					is_delete: item.is_delete,
				};
			});
			return specialists;
		}
		return [];
	};

	const getSpecialistOptions = async (
		serviceId: number | undefined,
	): Promise<ISelectOptional[]> => {
		if (!serviceId) {
			return [];
		}
		const { data, error } = await supabase
			.from("specialist_services")
			.select("specialists(*)")
			.eq("service_id", serviceId);
		if (error) {
			throw error;
		}
		console.log(`Options specilaist`);
		console.log(data);
		const optional: ISelectOptional[] = data.map((item) => {
			return {
				value: normalaizeData(item.specialists)[0].id,
				label: normalaizeData(item.specialists)[0].name,
			};
		});

		console.log(`Options specilaist: ${optional}`);
		return optional;
	};

	const updatePersonal = async (
		id: string | number | undefined,
		type: string | undefined,
		updates: Partial<ICustomer | ISpecialist>,
	) => {
		const { data, error } = await supabase
			.from(`${type}`)
			.update(updates)
			.eq("id", id)
			.select()
			.single();

		if (error) {
			throw error;
		}

		return data;
	};

	const deletePersonal = async (
		id: string | number | undefined,
		type: string | undefined,
	) => {
		return await updatePersonal(id, type, { is_delete: true });
	};

	const recoveryPersonal = async (
		id: string | number | undefined,
		type: string | undefined,
	) => {
		return await updatePersonal(id, type, { is_delete: false });
	};

	// const createNewSpecialist = async (body: ISpecialist) => {
	// 	return request({
	// 		url: _apiSpecialist,
	// 		method: "POST",
	// 		body: JSON.stringify(body),
	// 	});
	// };

	// const changePersonal = async (
	// 	personalId: string | undefined,
	// 	body: ICustomer | ISpecialist,
	// 	type: TypePeople
	// ) => {
	// 	return request({
	// 		url: `${
	// 			type === "customers" ? _apiCustomer : _apiSpecialist
	// 		}/${personalId}`,
	// 		method: "PUT",
	// 		body: JSON.stringify(body),
	// 	});
	// };

	// const changePersonal = async (
	// 	personalId: string | undefined,
	// 	body: ICustomer | ISpecialist,
	// 	type: TypePeople,
	// ) => {
	// 	if (personalId === body.id) {
	// 		return request({
	// 			url: `${
	// 				type === "customers" ? _apiCustomer : _apiSpecialist
	// 			}/${personalId}`,
	// 			method: "PATCH",
	// 			body: JSON.stringify(body),
	// 		});
	// 	} else {
	// 		navigate(`/${type}/${body.id}`, { replace: true });
	// 		await request({
	// 			url: `${
	// 				type === "customers" ? _apiCustomer : _apiSpecialist
	// 			}/${personalId}`,
	// 			method: "DELETE",
	// 		});

	// 		return request({
	// 			url: `${type === "customers" ? _apiCustomer : _apiSpecialist}`,
	// 			method: "POST",
	// 			body: JSON.stringify(body),
	// 		});
	// 	}
	// };

	const createSpecialistServices = async (
		services: IServices[],
		specialist_id: number,
	) => {
		const specialist_services = services.map((service) => ({
			specialist_id: specialist_id,
			service_id: service.id,
		}));
		const { data, error } = await supabase
			.from("specialist_services")
			.insert(specialist_services)
			.select();
		if (error) {
			throw error;
		}
		return data;
	};
	const changeSpecialistsServices = async (
		specialistId: number,
		servicesId: number[],
	) => {
		const { error } = await supabase
			.from("specialist_services")
			.delete()
			.eq("specialist_id", specialistId);
		if (error) {
			throw error;
		}

		if (servicesId.length > 0) {
			const addDate = servicesId.map((item) => {
				return { specialist_id: specialistId, service_id: item };
			});
			const { error } = await supabase
				.from("specialist_services")
				.insert(addDate)
				.select();
			if (error) {
				throw error;
			}
			return `Добавлены: ${servicesId}`;
		}

		return `Сервисы ${specialistId} измеенены`;
	};

	const changePersonal = async (
		personalId: string | undefined,
		body: Partial<ICustomer | ISpecialist>,
		type: TypePeople,
		services?: IServices[],
	) => {
		try {
			await updatePersonal(personalId, type, body);
			if (type === "specialists" && services) {
				await changeSpecialistsServices(
					Number(personalId),
					services?.map((item) => item.id),
				);
			}
		} catch (error) {
			console.log(error);
		}
	};

	return {
		getCustomer,
		getCustomers,
		getSpecialist,
		getSpecialists,
		createNewPersonal,
		deletePersonal,
		getSpecialistOptions,
		changePersonal,
		getPersonalByPhone,
		recoveryPersonal,
		createSpecialistServices,
		updatePersonal,
	};
};

export default useCustomerService;
