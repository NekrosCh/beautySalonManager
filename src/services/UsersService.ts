import { useHttp } from "../hooks/http.hook";
import { IManagersData } from "../shared/interfaces/users.interface";

export const useUsersService = () => {
	const { request, loadingStatus } = useHttp();

	const _apiUsers = "http://localhost:3001/users";

	const getUser = async (id: string | number): Promise<IManagersData> => {
		return await request({ url: `${_apiUsers}/${id}` });
	};

	return { getUser, loadingStatus };
};
