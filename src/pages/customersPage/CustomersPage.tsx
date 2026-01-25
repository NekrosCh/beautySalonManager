import { Params, useParams } from "react-router-dom";
import CCForm from "../../components/createCustomerForm/CCForm";
import CustomersList, {
	TypePeople,
} from "../../components/customersList/CustomersList";

import "./customersPage.scss";

function CustomersPage() {
	const { personal } = useParams<Params>();
	const person = personal as TypePeople;
	return (
		<section className="customers">
			<div className="customers__controls">
				<CCForm type={person} />
			</div>
			<div className="customers__list">
				<CustomersList type={person} />
			</div>
		</section>
	);
}

export default CustomersPage;
