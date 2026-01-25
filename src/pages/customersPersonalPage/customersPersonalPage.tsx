import { Params, useParams } from "react-router-dom";
import CPData from "../../components/customersPersonalData/customerPersonalData";
import CustomersRecordsList from "../../components/customersRecordsList/customersRecordsList";
import "./customersPersonalPage.scss";
import { TypePeople } from "../../components/customersList/CustomersList";

function CustomersPersonalPage() {
	let { userId, personal } = useParams<Params>();
	const person = personal as TypePeople;
	return (
		<section className="cPPage">
			<h2 className="cPPage__title">
				{personal?.charAt(0).toUpperCase()}
				{personal?.slice(1)} personal page
			</h2>
			<div className="cPPage__wrap">
				<div className="cPersonalData">
					<CPData customersId={userId} type={person} />
				</div>
				<div className="cPersonalRecords">
					<h3 className="cPersonalRecords__title">Records</h3>
					<CustomersRecordsList customersId={userId} type={personal} />
				</div>
			</div>
		</section>
	);
}

export default CustomersPersonalPage;
