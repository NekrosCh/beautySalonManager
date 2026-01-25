import { useHttp } from "../hooks/http.hook";
import {
	IMaterial,
	IMaterialOrder,
} from "../shared/interfaces/materials.interface";
import { IServicesOptional } from "../shared/interfaces/services.interface";

export const useMaterialsService = () => {
	const { request, loadingStatus } = useHttp();

	const _apiMaterials = "http://localhost:3001/materials";
	const _apiOrderMaterials = "http://localhost:3001/materialsOrder";

	const getMaterials = async (): Promise<IMaterial[]> => {
		return await request({ url: `${_apiMaterials}` });
	};

	const getMaterial = async (id: string): Promise<IMaterial> => {
		return request({
			url: `${_apiMaterials}/${id}`,
		});
	};

	// const addNewMaterials = (body: IMaterial) => {
	// 	return getMaterial(body.id).then((res) => {
	// 		const newMaterial = { ...res, quantity: res.quantity + body.quantity };
	// 		return request({
	// 			url: `${_apiMaterials}/${res.id}`,
	// 			method: "PATCH",
	// 			body: JSON.stringify(newMaterial),
	// 		});
	// 	});
	// };

	// const addNewMaterials = async (body: IMaterial[]) => {
	// 	const base = await getMaterials();
	// 	const newMaterial = base.map((item) => {
	// 		const addMat = body.find((obj) => obj.id === item.id);
	// 		if (addMat) {
	// 			return { ...item, quantity: item.quantity + addMat.quantity };
	// 		}
	// 		return item;
	// 	});
	// 	console.log(newMaterial);
	// 	return request({
	// 		url: _apiMaterials,
	// 		method: "PUT",
	// 		body: JSON.stringify(newMaterial),
	// 	});
	// };

	const addNewMaterials = async (body: IMaterial[]) => {
		const base = await getMaterials();
		const updateMaterial = body.map((item) => {
			const baseMat = base.find((obj) => obj.id === item.id);
			return request({
				url: `${_apiMaterials}/${item.id}`,
				method: "PATCH",
				body: JSON.stringify({
					...baseMat,
					quantity: baseMat!.quantity + item.quantity,
				}),
			});
		});
		const results = await Promise.all(updateMaterial);
		return results;
	};

	const newOrderMaterials = async (body: IMaterialOrder) => {
		return request({
			url: _apiOrderMaterials,
			method: "POST",
			body: JSON.stringify(body),
		});
	};

	const getMaterialsOptinal = async (): Promise<IServicesOptional[]> => {
		const base = await getMaterials();
		const optional: IServicesOptional[] = base.map((item) => {
			return { value: item.id, label: item.name };
		});
		return optional;
	};

	return {
		getMaterials,
		getMaterialsOptinal,
		loadingStatus,
		addNewMaterials,
		newOrderMaterials,
		getMaterial,
	};
};
