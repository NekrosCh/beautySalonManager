import { useHttp } from "../hooks/http.hook";
import { IServicesOptional } from "../shared/interfaces/services.interface";

export const useServicesService = () => {
	const { request, loadingStatus } = useHttp();

	const _apiUsers = "http://localhost:3001/services";

	const getServices = async (): Promise<string[]> => {
		return await request({ url: `${_apiUsers}` });
	};

	const getServicesOptinal = async (): Promise<IServicesOptional[]> => {
		const base = await getServices();
		const optional: IServicesOptional[] = base.map((item) => {
			return { value: item, label: item };
		});
		return optional;
	};

	return { getServices, getServicesOptinal, loadingStatus };
};
