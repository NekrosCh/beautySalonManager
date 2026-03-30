import { supabase } from "../libs/supabase/client";
import {
	IMaterial,
	IMaterialOrder,
} from "../shared/interfaces/materials.interface";
import { ISelectOptional } from "../shared/interfaces/services.interface";

export const useMaterialsService = () => {
	const getMaterials = async (): Promise<IMaterial[]> => {
		const { data, error } = await supabase
			.from("materials")
			.select("id, name, quantity")
			.order("name", { ascending: true });

		if (error) {
			throw error;
		}

		return data.length !== 0 ? data : [];
	};

	const getMaterial = async (id: string): Promise<IMaterial> => {
		const { data, error } = await supabase
			.from("materials")
			.select("id, name, quantity")
			.eq("id", id)
			.single();
		if (error) {
			throw error;
		}

		return data;
	};

	const addNewMaterials = async (body: IMaterial[]): Promise<IMaterial[]> => {
		const { data, error } = await supabase.rpc("increment_materials", {
			material_updates: body,
		});

		if (error) throw error;

		return data.materials;
	};

	const deleteMaterialsQuant = async (
		body: IMaterial[],
	): Promise<IMaterial[]> => {
		const { data, error } = await supabase.rpc("decrement_materials", {
			material_updates: body,
		});

		if (error) throw error;

		if (!data.success) {
			const errors = data.errors.join("\n");
			throw new Error(errors);
		}

		return data.materials;
	};

	const newOrderMaterials = async (body: IMaterialOrder) => {
		const { data, error } = await supabase.rpc("create_material_order_simple", {
			p_order_id: body.id,
			p_order_items: body.order,
		});

		if (error) {
			console.error("🔴 ОШИБКА:", {
				message: error.message,
				details: error.details,
				hint: error.hint,
				code: error.code,
			});
			throw error;
		}
		return { id: data.order_id, order: data.items };
	};

	const getMaterialsOptinal = async (): Promise<ISelectOptional[]> => {
		const base = await getMaterials();
		const optional: ISelectOptional[] = base.map((item) => {
			return { value: item.id, label: item.name };
		});
		return optional;
	};

	return {
		getMaterials,
		getMaterialsOptinal,
		addNewMaterials,
		newOrderMaterials,
		getMaterial,
		deleteMaterialsQuant,
	};
};
