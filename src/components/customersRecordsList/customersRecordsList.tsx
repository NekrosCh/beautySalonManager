import { useContext, useEffect, useState } from "react";
import CustomersRecordsItem from "../customersRecordsItem/customersRecordsItem";
import { AppointmentContext } from "../../context/appointmens/AppointmensContext";
import Spinner from "../spinner/Spinner";
import Error from "../error/Error";

interface ICRLProps {
	customersId: string | undefined;
	type: string | undefined;
}

function CustomersRecordsList({ customersId, type }: ICRLProps) {
	const { allAppointmens, loadingStatus, getPersonalAppointments } =
		useContext(AppointmentContext);

	useEffect(() => {
		getPersonalAppointments(customersId, type);
	}, []);

	if (loadingStatus === "loading") {
		return <Spinner />;
	} else if (loadingStatus === "error") {
		return (
			<>
				<Error />
				<button
					className="cPPage__reload"
					onClick={() => getPersonalAppointments(customersId, type)}
				>
					Try to reload
				</button>
			</>
		);
	} else if (allAppointmens.length === 0) {
		return <div>Записи отсутствуют</div>;
	}

	return (
		<>
			{allAppointmens.map((item, i) => {
				return <CustomersRecordsItem item={item} key={i} type={type} />;
			})}
		</>
	);
}

export default CustomersRecordsList;
