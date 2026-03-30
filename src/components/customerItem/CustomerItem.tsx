import { memo } from "react";
import "./customerItem.scss";
import { Link } from "react-router-dom";
import { ICustomer } from "../../shared/interfaces/customer.interface";
import { ISpecialist } from "../../shared/interfaces/specialist.interface";
import { TypePeople } from "../customersList/CustomersList";

type CustomerProps<T> = {
	item: T;
	openModal: (state: number | string) => void;
	type: TypePeople;
};

// name, phone, email, age, openModal, id

export function isCustomer(
	person: ICustomer | ISpecialist | null,
): person is ICustomer {
	if (person) {
		return "email" in person;
	}
	return false;
}

const CustomerItem = memo((props: CustomerProps<ICustomer | ISpecialist>) => {
	return (
		<div className="customer">
			<div className="customer__info">
				<span className="customer__name">Name: {props.item.name}</span>
				{!isCustomer(props.item) ? (
					<>
						<span className="customer__services">
							Services:{" "}
							{props.item.services.map((service) => service.name).join(", ")}
						</span>
					</>
				) : null}

				<span className="customer__phone">Phone: {props.item.phone}</span>
				{isCustomer(props.item) ? (
					<>
						<span className="customer__email">
							Email: {props.item.email ? props.item.email : "no data"}
						</span>
						<span className="customer__age">
							Age: {props.item.age ? props.item.age : "no data"}
						</span>
					</>
				) : null}
			</div>
			{props.openModal ? (
				<>
					<button className="customer__pp">
						<Link
							to={`/${
								props.type === "customers" ? "customers" : "specialists"
							}/${props.item.id}`}
						>
							Personal page
						</Link>
					</button>
					<button
						className="customer__cancel"
						onClick={() => {
							props.openModal(props.item.id);
						}}
					>
						Delete
					</button>
				</>
			) : null}
		</div>
	);
});

export default CustomerItem;
