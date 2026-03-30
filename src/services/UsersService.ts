// import { useHttp } from "../hooks/http.hook";
import { supabase } from "../libs/supabase/client";

import { IManagersData } from "../shared/interfaces/users.interface";

// export const useUsersService = () => {
// 	const { request, loadingStatus } = useHttp();

// 	const _apiUsers = "http://localhost:3001/users";

// 	const getUser = async (id: string | number): Promise<IManagersData> => {
// 		return await request({ url: `${_apiUsers}/${id}` });
// 	};

// 	return { getUser, loadingStatus };
// };

export const useUsersService = () => {
	const getUser = async (login: string): Promise<IManagersData | null> => {
		try {
			const { data, error } = await supabase
				.from("users")
				.select("*")
				.eq("login", login)
				.maybeSingle();

			if (error) {
				console.log("Ошибка базы данных");
				return null;
			}

			return data;
		} catch (error) {
			console.log("Ошибка загрузки юзеров");
			return null;
		}
	};

	return { getUser };
};
