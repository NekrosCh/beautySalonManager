import { IMaterial } from "../../shared/interfaces/materials.interface";
import "./materialsItem.scss";

function MaterialsItem({ name, quantity }: IMaterial) {
	return (
		<div className="materialsItem">
			<div className="materialsItem__name">Material: {name}</div>
			<div className="materialsItem__quantity">Quantity: {quantity}</div>
		</div>
	);
}

export default MaterialsItem;
