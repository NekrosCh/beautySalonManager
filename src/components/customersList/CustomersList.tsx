import React, { useEffect, useState, useCallback } from "react";
import Error from "../error/Error";
import Spinner from "../spinner/Spinner";
import CustomerItem from "../customerItem/CustomerItem";
import useCustomersStore from "../../context/customerAndSpecialistsStore/customersAndSpecialistsStore";
import useCustomerService from "../../services/CustomerAndSpecialistService";
import { ICustomer } from "../../shared/interfaces/customer.interface";
import { ISpecialist } from "../../shared/interfaces/specialist.interface";
import CancelModalCS from "../modalCust/CancelModalCS";
import { loadingStatusOptions } from "../../hooks/http.hook";

export type TypePeople = "customers" | "specialists";
interface ICustomersListProps {
	type: TypePeople;
}

function CustomersList({ type }: ICustomersListProps) {
	const { getCustomers, getSpecialists } = useCustomerService();
	const [loadingStatus, setLoadingStatus] =
		useState<loadingStatusOptions>("idle");

	const customers = useCustomersStore((state) => state.customers);
	const changeCustomers = useCustomersStore((state) => state.changeCustomers);

	const [isOpen, setIsOpen] = useState(false);
	const [selectedId, selectId] = useState<number | string>(0);
	const loadCustomers = (): void => {
		setLoadingStatus("loading");
		switch (type) {
			case "customers":
				getCustomers()
					.then((res) => {
						changeCustomers(res);
						setLoadingStatus("idle");
					})
					.catch(() => {
						console.log("Не удалось загрузить список клиентов");
						setLoadingStatus("error");
					});
				break;
			case "specialists":
				getSpecialists()
					.then((res) => {
						changeCustomers(res);
						setLoadingStatus("idle");
					})
					.catch(() => {
						console.log("Не удалось загрузить список специалистов");
						setLoadingStatus("error");
					});
				break;
		}
	};

	useEffect(() => {
		loadCustomers();
	}, [type]);

	const handleOpenModal = useCallback((id: number | string) => {
		setIsOpen(true);
		selectId(id);
	}, []);

	const renderCustomers = (
		data: ICustomer[] | ISpecialist[],
	): React.ReactNode[] => {
		console.log("Перерисованы компоненты");
		return data.map((item): React.ReactNode => {
			return (
				<CustomerItem
					key={item.id}
					item={item}
					openModal={handleOpenModal}
					type={type}
				/>
			);
		});
	};

	if (loadingStatus === "loading") {
		return <Spinner />;
	} else if (loadingStatus === "error") {
		return (
			<>
				<Error />
				<button className="schedule__reload" onClick={loadCustomers}>
					Try to reload
				</button>
			</>
		);
	}
	return (
		<>
			{customers.length ? (
				renderCustomers(customers)
			) : (
				<div>There were no clients at this time.</div>
			)}
			<CancelModalCS
				handleClose={setIsOpen}
				selectedId={selectedId}
				isOpen={isOpen}
				// key={selectedId}
			/>
		</>
	);
}

export default CustomersList;
