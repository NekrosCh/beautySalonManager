import { supabase } from "../libs/supabase/client";
import {
	ISelectOptional,
	IServices,
} from "../shared/interfaces/services.interface";

export const useServicesService = () => {
	const getServices = async (): Promise<IServices[]> => {
		const { data, error } = await supabase.from("services").select("*");

		if (error) {
			throw error;
		}

		return data;
	};

	const getServicesOptinal = async (): Promise<ISelectOptional[]> => {
		const base = await getServices();
		const optional: ISelectOptional[] = base.map((item) => {
			return { value: item.id, label: item.name };
		});
		return optional;
	};

	return { getServices, getServicesOptinal };
};
