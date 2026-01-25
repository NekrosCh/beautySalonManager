import { useNavigate } from "react-router-dom";
import { TypePeople } from "../components/customersList/CustomersList";
import { useHttp } from "../hooks/http.hook";
import { ICustomer } from "../shared/interfaces/customer.interface";
import { IServicesOptional } from "../shared/interfaces/services.interface";
import { ISpecialist } from "../shared/interfaces/specialist.interface";

const useCustomerService = () => {
	const { request, loadingStatus } = useHttp();
	const navigate = useNavigate();

	const _apiCustomer = "http://localhost:3001/customers";
	const _apiSpecialist = "http://localhost:3001/specialists";
	const _api = "http://localhost:3001";

	const getCustomer = async (
		id: string | undefined | number
	): Promise<ICustomer> => {
		return await request({ url: `${_apiCustomer}/${id}` });
	};

	const editCustomerServices = async (
		newService: string,
		idCustomer: string | number
	): Promise<any> => {
		let baseServices = (await getCustomer(idCustomer)).services;
		console.log(`new service: ${newService}`);
		if (baseServices.includes(newService)) {
			console.log("Такой сервис уже есть");
		} else {
			baseServices.push(newService);
		}
		console.log(`base service: ${baseServices}`);
		return await request({
			url: `${_apiCustomer}/${idCustomer}`,
			method: "PATCH",
			body: JSON.stringify({ services: baseServices }),
		});
	};

	const getCustomers = async (): Promise<ICustomer[]> => {
		return await request({ url: _apiCustomer });
	};

	const createNewCustomer = async (body: ICustomer) => {
		return request({
			url: _apiCustomer,
			method: "POST",
			body: JSON.stringify(body),
		});
	};

	const deleteCustomer = async (
		id: string | number | undefined,
		type: string | undefined
	) => {
		return await request({ url: `${_api}/${type}/${id}`, method: "DELETE" });
	};

	const getSpecialist = async (
		id: string | undefined | number
	): Promise<ISpecialist> => {
		return await request({ url: `${_apiSpecialist}/${id}` });
	};

	const getSpecialists = async (): Promise<ISpecialist[]> => {
		return await request({ url: _apiSpecialist });
	};

	const getSpecialistOptions = async (
		filtred: string | undefined
	): Promise<IServicesOptional[]> => {
		const base = await getSpecialists();
		if (filtred) {
			const optional: IServicesOptional[] = base
				.filter((item) => item.services.includes(filtred))
				.map((item) => {
					return { value: item.id.toString(), label: item.name };
				});
			return optional;
		} else {
			const optional: IServicesOptional[] = base.map((item) => {
				return { value: item.id.toString(), label: item.name };
			});
			return optional;
		}
	};

	const deleteSpecialist = async (id: string | number | undefined) => {
		return await request({ url: `${_apiSpecialist}/${id}`, method: "DELETE" });
	};

	const createNewSpecialist = async (body: ISpecialist) => {
		return request({
			url: _apiSpecialist,
			method: "POST",
			body: JSON.stringify(body),
		});
	};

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

	const changePersonal = async (
		personalId: string | undefined,
		body: ICustomer | ISpecialist,
		type: TypePeople
	) => {
		if (personalId === body.id) {
			return request({
				url: `${
					type === "customers" ? _apiCustomer : _apiSpecialist
				}/${personalId}`,
				method: "PATCH",
				body: JSON.stringify(body),
			});
		} else {
			navigate(`/${type}/${body.id}`, { replace: true });
			await request({
				url: `${
					type === "customers" ? _apiCustomer : _apiSpecialist
				}/${personalId}`,
				method: "DELETE",
			});

			return request({
				url: `${type === "customers" ? _apiCustomer : _apiSpecialist}`,
				method: "POST",
				body: JSON.stringify(body),
			});
		}
	};

	return {
		loadingStatus,
		getCustomer,
		createNewCustomer,
		getCustomers,
		deleteCustomer,
		getSpecialist,
		getSpecialists,
		createNewSpecialist,
		deleteSpecialist,
		getSpecialistOptions,
		changePersonal,
		editCustomerServices,
	};
};

export default useCustomerService;
