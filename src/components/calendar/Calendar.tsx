import { Calendar as LibCalendar } from "react-calendar";
import { useContext, useEffect } from "react";
import "react-calendar/dist/Calendar.css";
import { AppointmentContext } from "../../context/appointmens/AppointmensContext";
import "./calendar.scss";

function Calendar() {
	const { calendarDate, setDateAndFilter } = useContext(AppointmentContext);

	useEffect(() => {
		setDateAndFilter(null);
	}, []);

	return (
		<div className="calendar">
			<LibCalendar
				onChange={(value) => {
					setDateAndFilter(value);
				}}
				value={calendarDate}
				selectRange
			/>
			<button className="calendar__btn" onClick={() => setDateAndFilter(null)}>
				Reset date
			</button>
		</div>
	);
}

export default Calendar;
