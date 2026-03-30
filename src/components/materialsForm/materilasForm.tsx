import { ChangeEvent, FormEvent, useState, useEffect } from "react";
import useMaterialsStore from "../../context/materials/materialsContext";
import { useMaterialsService } from "../../services/MaterialsService";
import "./materialsForm.scss";
import { ISelectOptional } from "../../shared/interfaces/services.interface";
import { IMaterial } from "../../shared/interfaces/materials.interface";
import MaterialsFormFields from "../materialsFormFields/materilasFormFields";

interface IMaterialsForm {
	type: "order" | "add" | "delete";
}

interface IMaterialsFields extends IMaterial {
	idFields: number;
}

function MaterialsForm({ type }: IMaterialsForm) {
	const {
		getMaterialsOptinal,
		addNewMaterials,
		newOrderMaterials,
		deleteMaterialsQuant,
	} = useMaterialsService();
	const changeMaterials = useMaterialsStore((state) => state.changeMaterials);
	const materials = useMaterialsStore((state) => state.materials);
	const [creationStatus, setCreationStatus] = useState<boolean>(false);
	const [selectOptionsMaterials, setSelectOptionsMaterial] = useState<
		ISelectOptional[]
	>([]);
	const materialsMap = new Map(
		materials.map((material) => [material.id, material.quantity]),
	);

	const [btnAddStatus, setBtnAddStatus] = useState<boolean>(false);
	const [btnDelStatus, setBtnDelStatus] = useState<boolean>(false);

	const [selectedFields, setSelectedFields] = useState<IMaterialsFields[]>([
		{
			idFields: 1,
			id: "",
			name: "",
			quantity: 0,
		},
	]);

	useEffect(() => {
		getMaterialsOptinal()
			.then((res) => {
				setSelectOptionsMaterial(res);
			})
			.catch((e) => {
				console.log("Ошибка запроса материалов");
			});
	}, []);

	const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setCreationStatus(true);
		setBtnDelStatus(true);
		switch (type) {
			case "order":
				const idOrder = Date.now();
				const orderItems = {
					id: String(idOrder),
					order: selectedFields.map((item) => {
						return {
							material_id: item.id,
							quantity: Number(item.quantity),
						};
					}),
				};
				newOrderMaterials(orderItems)
					.then((res) => {
						console.log(res);
						setCreationStatus(false);
						setSelectedFields([
							{
								idFields: 1,
								id: "",
								name: "",
								quantity: 0,
							},
						]);
						setBtnDelStatus(false);
						console.log(`Успешно создан заказ №${res.id}`);
					})
					.catch(() => {
						alert(`Не удалось отправить заказ ${idOrder}`);
						setCreationStatus(false);
						setBtnDelStatus(false);
					});
				break;
			case "add":
				const newMat: IMaterial[] = selectedFields.map((item) => {
					return {
						id: item.id,
						name: item.name,
						quantity: item.quantity,
					};
				});
				addNewMaterials(newMat)
					.then((res) => {
						console.log(res);
						setCreationStatus(false);
						setSelectedFields([
							{
								idFields: 1,
								id: "",
								name: "",
								quantity: 0,
							},
						]);
						setBtnDelStatus(false);
						changeMaterials(res);
					})
					.catch(() => {
						alert(`Не удалось добавить новые материалы`);
						setBtnDelStatus(false);
						setCreationStatus(false);
					});
				break;
			case "delete":
				const delMat: IMaterial[] = selectedFields.map((item) => {
					return {
						id: item.id,
						name: item.name,
						quantity: item.quantity,
					};
				});
				deleteMaterialsQuant(delMat)
					.then((res) => {
						console.log(res);
						setCreationStatus(false);
						setSelectedFields([
							{
								idFields: 1,
								id: "",
								name: "",
								quantity: 0,
							},
						]);
						setBtnDelStatus(false);
						changeMaterials(res);
					})
					.catch(() => {
						alert(`Не удалось списать материалы`);
						setBtnDelStatus(false);
						setCreationStatus(false);
					});
				break;
		}
	};

	const handleChangeSelect = (
		selected: ISelectOptional | null,
		idFields: number,
	) => {
		setSelectedFields((prev) =>
			prev.map((item) =>
				item.idFields === idFields
					? {
							...item,
							id: selected?.value.toString() || "",
							name: selected?.label || "",
						}
					: item,
			),
		);
	};

	const handleChange = (
		e: ChangeEvent<HTMLInputElement>,
		idFields: number,
		selectedOptions: ISelectOptional,
	) => {
		let value = e.target.value;

		if (value && value.startsWith("0") && value.length > 1) {
			// Убираем все ведущие нули
			value = value.replace(/^0+/, "");

			// Обновляем значение напрямую в DOM
			e.target.value = value;
		}

		setSelectedFields((prev) =>
			prev.map((item) =>
				item.idFields === idFields
					? {
							...item,
							quantity:
								type === "delete"
									? +Math.max(
											0,
											Math.min(
												Number(
													materialsMap.get(selectedOptions.value.toString()),
												),
												Number(value) || 0,
											),
										)
									: +Math.max(0, Math.min(100, Number(value) || 0)),
						}
					: item,
			),
		);
	};

	const addBlockMaterial = () => {
		if (selectedFields.length < selectOptionsMaterials.length - 1) {
			setBtnAddStatus(false);
		} else {
			setBtnAddStatus(true);
		}
		setBtnDelStatus(true);
		setSelectedFields((prev) => {
			return [
				...prev,
				{
					idFields: prev[prev.length - 1].idFields + 1,
					id: "",
					name: "",
					quantity: 0,
				},
			];
		});
	};

	const delBlockMaterial = (idFields: number) => {
		setSelectedFields((prev) =>
			prev.filter((item) => item.idFields !== idFields),
		);
		if (selectedFields.length < 3) {
			setBtnDelStatus(false);
		}
	};

	const renderBlockMaterials = (arr: IMaterialsFields[]) => {
		return arr.map((item) => {
			const selectOptions = selectOptionsMaterials.filter((option) =>
				arr.every((item) => item.id !== option.value),
			);

			return (
				<MaterialsFormFields
					key={item.idFields}
					selectOptions={selectOptions}
					selectedOptions={{
						value: item.id,
						label: item.name || "Material name",
					}}
					idFields={item.idFields}
					quantity={item.quantity}
					handleChangeSelect={handleChangeSelect}
					handleChange={handleChange}
					btnDelStatus={btnDelStatus}
					delBlockMaterial={delBlockMaterial}
				/>
			);
		});
	};

	return (
		<form className="materialsForm" onSubmit={handleSubmit}>
			<details>
				<summary className="materialsForm__title">
					{type.charAt(0).toLocaleUpperCase()}
					{type.slice(1)} materials
				</summary>

				{renderBlockMaterials(selectedFields)}

				<button
					type="button"
					className="materials__add"
					onClick={addBlockMaterial}
					disabled={btnAddStatus}
				>
					+
				</button>

				<button disabled={creationStatus}>
					{type.charAt(0).toLocaleUpperCase()}
					{type.slice(1)}
				</button>
			</details>
		</form>
	);
}
export default MaterialsForm;
