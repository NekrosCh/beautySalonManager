import AppointmentItem from "../appointmentItem/AppointmentItem";
import { AppointmentContext } from "../../context/appointmens/AppointmensContext";
import React, { useContext, useEffect, useState, useCallback } from "react";
import {
	IAppointment,
	ActiveAppointment,
} from "../../shared/interfaces/appointment.interface";
import Error from "../error/Error";
import Spinner from "../spinner/Spinner";
import CancelModal from "../modal/CancelModal";

function AppointmentList() {
	const {
		activeAppointmens,
		getActiveAppointmens,
		loadingStatus,
		calendarDate,
	} = useContext(AppointmentContext);

	const [isOpen, setIsOpen] = useState(false);
	const [selectedId, selectId] = useState(0);

	useEffect(() => {
		getActiveAppointmens();
	}, [calendarDate]);

	const handleOpenModal = useCallback((id: number) => {
		setIsOpen(true);
		selectId(id);
	}, []);

	const renderApointmens = (
		data: IAppointment[] | ActiveAppointment[] | []
	): React.ReactNode[] => {
		console.log(data);
		return data.map((item): React.ReactNode => {
			return (
				<AppointmentItem
					key={item.id}
					{...item}
					openModal={handleOpenModal}
					getActiveAppointmens={getActiveAppointmens}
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
				<button className="schedule__reload" onClick={getActiveAppointmens}>
					Try to reload
				</button>
			</>
		);
	}
	return (
		<>
			{activeAppointmens.length ? (
				renderApointmens(activeAppointmens)
			) : (
				<div>There were no clients at this time.</div>
			)}
			<CancelModal
				handleClose={setIsOpen}
				selectedId={selectedId}
				isOpen={isOpen}
			/>
		</>
	);
}

export default AppointmentList;
