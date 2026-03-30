import MaterialsForm from "../../components/materialsForm/materilasForm";
import MaterialsList from "../../components/materialsList/materialsList";
import "./materialsPage.scss";

function MaterialsPage() {
	return (
		<section className="materials">
			<div className="materials__controls">
				<MaterialsForm type="order" />
				<MaterialsForm type="add" />
				<MaterialsForm type="delete" />
			</div>
			<div className="materials__list">
				<MaterialsList />
			</div>
		</section>
	);
}

export default MaterialsPage;
