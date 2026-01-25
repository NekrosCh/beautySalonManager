import { ChangeEvent, FormEvent, useState, useEffect } from "react";
import useMaterialsStore from "../../context/materials/materialsContext";
import { useMaterialsService } from "../../services/MaterialsService";
import "./materialsForm.scss";
import { IServicesOptional } from "../../shared/interfaces/services.interface";
import { IMaterial } from "../../shared/interfaces/materials.interface";
import MaterialsFormFields from "../materialsFormFields/materilasFormFields";

interface IMaterialsForm {
	type: "order" | "add";
}

interface IMaterialsFields extends IMaterial {
	idFields: number;
}

function MaterialsForm({ type }: IMaterialsForm) {
	const {
		getMaterials,
		getMaterialsOptinal,
		addNewMaterials,
		newOrderMaterials,
	} = useMaterialsService();
	const changeMaterials = useMaterialsStore((state) => state.changeMaterials);
	const [creationStatus, setCreationStatus] = useState<boolean>(false);
	const [selectOptionsMaterials, setSelectOptionsMaterial] = useState<
		IServicesOptional[]
	>([]);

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
		switch (type) {
			case "order":
				const idOrder = Date.now();
				newOrderMaterials({
					id: idOrder.toString(),
					order: selectedFields.map((item) => {
						return {
							id: item.id,
							name: item.name,
							quantity: item.quantity,
						};
					}),
				})
					.then(() => {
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
					})
					.catch(() => {
						alert(`Не удалось отправить заказ ${idOrder}`);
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
					.then(() => {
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
						getMaterials()
							.then((res) => {
								changeMaterials(res);
							})
							.catch(() => {
								console.log("Не удалось загрузить список материалов");
							});
					})
					.catch(() => {
						alert(`Не удалось добавить новые материалы`);
						setBtnDelStatus(false);
					});
				break;
		}
	};

	const handleChangeSelect = (
		selected: IServicesOptional | null,
		idFields: number
	) => {
		setSelectedFields((prev) =>
			prev.map((item) =>
				item.idFields === idFields
					? {
							...item,
							id: selected?.value || "",
							name: selected?.label || "",
					  }
					: item
			)
		);
	};

	const handleChange = (e: ChangeEvent<HTMLInputElement>, idFields: number) => {
		const { value } = e.target;
		setSelectedFields((prev) =>
			prev.map((item) =>
				item.idFields === idFields
					? {
							...item,
							quantity: +value,
					  }
					: item
			)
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
			prev.filter((item) => item.idFields !== idFields)
		);
		if (selectedFields.length < 3) {
			setBtnDelStatus(false);
		}
	};

	const renderBlockMaterials = (arr: IMaterialsFields[]) => {
		return arr.map((item) => {
			const selectOptions = selectOptionsMaterials.filter((option) =>
				arr.every((item) => item.id !== option.value)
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
			<div className="materialsForm__title">
				{type.charAt(0).toLocaleUpperCase()}
				{type.slice(1)} materials
			</div>

			{renderBlockMaterials(selectedFields)}

			{/* <label htmlFor="name">
				Name<span>*</span>
			</label>
			<Select
				name="material"
				styles={customSelectStyle}
				options={selectOptionsMaterials}
				value={selectedOptionsMaterial}
				onChange={handleChangeSelect}
				placeholder="Material name"
				noOptionsMessage={() => "Нет доступных вариантов"}
			/>
			<label htmlFor="quantity">
				Quantity<span>*</span>
			</label>
			<input
				type="number"
				name="quantity"
				id="quantity"
				placeholder="Select quantity"
				required
				value={formData.quantity}
				onChange={handleChange}
			/> */}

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
		</form>
	);
}
export default MaterialsForm;
