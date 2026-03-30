import dayjs from "dayjs";
import { IAppointment } from "../../shared/interfaces/appointment.interface";
import "./customersRecordsItem.scss";

interface ICustomerRecordsItemProps {
	item: IAppointment;
	type: string | undefined;
}
function CustomersRecordsItem({ item, type }: ICustomerRecordsItemProps) {
	const formattedDate = dayjs(item.date).format("DD/MM/YYYY HH:mm");
	return (
		<div className="custRecItem">
			<div className="records__service">Service: {item.services[0].name}</div>
			{type === "customers" ? (
				<div className="records__specialist">
					Specialist: {item.specialists[0].name}
				</div>
			) : null}
			{type === "specialists" ? (
				<div className="records__specialist">
					Client: {item.customers[0].name}
				</div>
			) : null}

			<div className="records__date">Date: {formattedDate}</div>
		</div>
	);
}

export default CustomersRecordsItem;
