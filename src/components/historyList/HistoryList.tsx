import AppointmentItem from "../appointmentItem/AppointmentItem";
import { AppointmentContext } from "../../context/appointmens/AppointmensContext";
import { useContext, useEffect, useState } from "react";
import Spinner from "../spinner/Spinner";
import Error from "../error/Error";

function HistoryList() {
	const { allAppointmens, getAppointments, loadingStatus, calendarDate } =
		useContext(AppointmentContext);

	useEffect(() => {
		getAppointments();
	}, [calendarDate]);

	if (loadingStatus === "loading") {
		return <Spinner />;
	} else if (loadingStatus === "error") {
		return (
			<>
				<Error />
				<button className="schedule__reload" onClick={getAppointments}>
					Try to reload
				</button>
			</>
		);
	}
	return (
		<>
			{allAppointmens.length ? (
				allAppointmens.map((item) => {
					return <AppointmentItem key={item.id} {...item} />;
				})
			) : (
				<div>There were no clients at this time.</div>
			)}
		</>
	);
}

export default HistoryList;
