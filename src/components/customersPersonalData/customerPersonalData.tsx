import "./customersPersonalData.scss";
import useCustomersStore from "../../context/customerAndSpecialistsStore/customersAndSpecialistsStore";
import { useEffect, useState } from "react";
import useCustomerService from "../../services/CustomerAndSpecialistService";
import Spinner from "../spinner/Spinner";
import Error from "../error/Error";
import { isCustomer } from "../customerItem/CustomerItem";
import ChangePersonalDataModal from "../changePersonalDataModal/ChangePersonalDataModal";
import PersonalAvatar from "../personalAvatar/PersonalAvatar";
import { TypePeople } from "../customersList/CustomersList";
import useAppointmentService from "../../services/AppointmentService";
import { loadingStatusOptions } from "../../hooks/http.hook";

interface ICPDataProps {
	customersId: string | undefined;
	type: TypePeople;
}

function CPData({ customersId, type }: ICPDataProps) {
	const { getCustomer, getSpecialist } = useCustomerService();
	const { getMostPopularSpecialist } = useAppointmentService();
	const { customer, changeCustomer } = useCustomersStore();
	const [favSpecialist, setFavSpecialist] = useState<string>("");
	const [isOpen, setIsOpen] = useState<boolean>(false);
	const [loadingStatus, setLoadingStatus] =
		useState<loadingStatusOptions>("idle");

	const loadCustomer = (customersId: string | undefined) => {
		setLoadingStatus("loading");
		switch (type) {
			case "customers":
				getCustomer(customersId)
					.then((res) => {
						changeCustomer(res);
						getMostPopularSpecialist(res.id)
							.then((mostSpec) => {
								setFavSpecialist(mostSpec);
								setLoadingStatus("idle");
							})
							.catch(() => {
								console.log("Не удалось загрузить Fav Specialist");
								setFavSpecialist("Ниндзя");
								setLoadingStatus("idle");
								// setLoadingStatus("error");
							});
					})
					.catch(() => {
						console.log("Erorr");
						setLoadingStatus("error");
					});
				break;
			case "specialists":
				getSpecialist(customersId)
					.then((res) => {
						changeCustomer(res);
						setLoadingStatus("idle");
					})
					.catch(() => {
						console.log("Erorr");
						setLoadingStatus("error");
					});
				break;
		}
	};

	useEffect(() => {
		loadCustomer(customersId);
	}, []);

	if (loadingStatus === "loading") {
		return <Spinner />;
	}

	if (loadingStatus === "error") {
		return (
			<>
				<Error />
				<button
					className="cPPage__reload"
					onClick={() => loadCustomer(customersId)}
				>
					Try to reload
				</button>
			</>
		);
	}

	return (
		<div className="CPData">
			<PersonalAvatar
				personalId={customersId}
				baseAvatarUrl={customer?.avatar_url}
				type={type}
			/>
			<ul>
				<li className="CPData__info">Name: {customer?.name ?? "Ninja"}</li>
				<li className="CPData__info">Phone: {customer?.phone ?? "Secret"}</li>
				{isCustomer(customer) ? (
					<>
						<li className="CPData__info">
							Email: {customer?.email ? customer?.email : "no email"}
						</li>
						<li className="CPData__info">
							Age: {customer?.age ? customer?.age : "no data"}
						</li>
					</>
				) : null}
				<li className="CPData__info">
					Services:{" "}
					{customer?.services.map((item) => item.name).join(", ") ?? "unknown"}
				</li>
				{type === "customers" ? (
					<li className="CPData__info">Fav specialist: {favSpecialist}</li>
				) : null}
			</ul>
			<button className="btn_change" onClick={() => setIsOpen(true)}>
				Change Data
			</button>

			<ChangePersonalDataModal
				type={type}
				isOpen={isOpen}
				handleClose={setIsOpen}
				personalId={customersId}
			/>
		</div>
	);
}

export default CPData;
