import { ChangeEvent } from "react";
import { customSelectStyle } from "../../utils/selectStyle";
import "./materialsFormFields.scss";
import Select from "react-select";
import { IServicesOptional } from "../../shared/interfaces/services.interface";

interface IMaterialsFormFields {
	selectOptions: IServicesOptional[];
	selectedOptions: IServicesOptional;
	idFields: number;
	quantity: number;
	btnDelStatus: boolean;
	handleChangeSelect: (
		selected: IServicesOptional | null,
		idFields: number
	) => void;
	handleChange: (
		selected: ChangeEvent<HTMLInputElement>,
		idFields: number
	) => void;
	delBlockMaterial: (idFields: number) => void;
}

function MaterialsFormFields({
	selectOptions,
	selectedOptions,
	idFields,
	handleChangeSelect,
	handleChange,
	quantity,
	btnDelStatus,
	delBlockMaterial,
}: IMaterialsFormFields) {
	return (
		<>
			<label htmlFor="name">
				Name<span>*</span>
			</label>
			<Select
				name="material"
				styles={customSelectStyle}
				options={selectOptions}
				value={selectedOptions}
				onChange={(selected) => handleChangeSelect(selected, idFields)}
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
				value={quantity}
				onChange={(e) => handleChange(e, idFields)}
			/>
			{btnDelStatus ? (
				<button
					className="materials__del"
					onClick={() => delBlockMaterial(idFields)}
				>
					Delete
				</button>
			) : null}
		</>
	);
}
export default MaterialsFormFields;
