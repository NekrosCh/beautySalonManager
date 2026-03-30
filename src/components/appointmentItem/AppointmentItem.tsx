import { useEffect, useState, memo } from "react";
import { IAppointment } from "../../shared/interfaces/appointment.interface";
import "./appointmentItem.scss";
import dayjs from "dayjs";
import { Optional } from "utility-types";
import { Link } from "react-router-dom";

// type Optional<T, K extends keyof T> = Pick<Partial<T>, K> & Omit<T, K>

type AppointmentProps = Optional<IAppointment, "canceled"> & {
	openModal?: (state: number) => void;
	getActiveAppointmens?: () => void;
};

const AppointmentItem = memo(
	({
		id,
		date,
		canceled,
		customers,
		services,
		openModal,
		getActiveAppointmens,
	}: AppointmentProps) => {
		const [timeLeft, changeTimeLeft] = useState<string | null>(null);

		useEffect(() => {
			changeTimeLeft(
				`${dayjs(date).diff(undefined, "h")}:${
					dayjs(date).diff(undefined, "m") % 60
				}`,
			);
			const intervalId = setInterval(() => {
				if (dayjs(date).diff(undefined, "m") <= 0) {
					if (getActiveAppointmens) {
						getActiveAppointmens();
					}
					clearInterval(intervalId);
				} else {
					changeTimeLeft(
						`${dayjs(date).diff(undefined, "h")}:${
							dayjs(date).diff(undefined, "m") % 60
						}`,
					);
				}
			}, 60000);
			return () => {
				clearInterval(intervalId);
			};
		}, [date]);

		const formattedDate = dayjs(date).format("DD/MM/YYYY HH:mm");
		return (
			<div className="appointment">
				<div className="appointment__info">
					<span className="appointment__date">Date: {formattedDate}</span>
					<span className="appointment__name">Name: {customers[0].name}</span>
					<span className="appointment__service">
						Service: {services[0].name}
					</span>
					<span className="appointment__phone">
						Phone: {customers[0].phone}
					</span>
				</div>
				{!canceled && openModal ? (
					<>
						<div className="appointment__time">
							<span>Time left:</span>
							<span className="appointment__timer">{timeLeft}</span>
						</div>
						<button className="appointment__pp">
							<Link to={`/customers/${customers[0].id}`}>Personal page</Link>
						</button>
						<button
							className="appointment__cancel"
							onClick={() => {
								openModal(id);
							}}
						>
							Cancel
						</button>
					</>
				) : null}
				{canceled ? (
					<div className="appointment__canceled">Canceled</div>
				) : null}
			</div>
		);
	},
);

export default AppointmentItem;
