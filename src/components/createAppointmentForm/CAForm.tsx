import "./caform.scss";
import useAppointmentService from "../../services/AppointmentService";
import { ChangeEvent, FormEvent, useState, useContext, useEffect } from "react";
import {
	IAppointmentCreate,
	IFormDataAppointment,
} from "../../shared/interfaces/appointment.interface";
import { AppointmentContext } from "../../context/appointmens/AppointmensContext";
import useCustomerService from "../../services/CustomerAndSpecialistService";
import Select from "react-select";
import { useServicesService } from "../../services/ServicesService";
import { ISelectOptional } from "../../shared/interfaces/services.interface";
import { customSelectStyle } from "../../utils/selectStyle";
import { CustomerCreate } from "../../shared/interfaces/customer.interface";

function CAForm() {
	const { createNewAppointmen } = useAppointmentService();
	const { getServicesOptinal } = useServicesService();
	const { getSpecialistOptions } = useCustomerService();
	const { getActiveAppointmens } = useContext(AppointmentContext);
	const { createNewPersonal, getPersonalByPhone, recoveryPersonal } =
		useCustomerService();
	const [formData, setFormData] = useState<IFormDataAppointment>({
		id: Date.now(),
		name: "",
		service_id: 0,
		phone: "",
		date: "",
		specialist_id: 0,
	});

	const [creationStatus, setCreationStatus] = useState<boolean>(false);
	const [selectOptionsServices, setSelectOptionsService] = useState<
		ISelectOptional[]
	>([]);
	const [selectedOptionsServices, setSelectedOptionsServices] =
		useState<ISelectOptional | null>(null);

	const [selectOptionsSpecialists, setSelectOptionsSpecialists] = useState<
		ISelectOptional[]
	>([]);
	const [selectedOptionsSpecialist, setSelectedOptionsSpecialists] =
		useState<ISelectOptional | null>(null);

	useEffect(() => {
		getServicesOptinal()
			.then((res) => setSelectOptionsService(res))
			.catch(() => console.log("Произошла ошибка загрузки Options"));
	}, []);

	useEffect(() => {
		// console.log(`Options id service: ${selectedOptionsServices?.value}`);
		// console.log(selectedOptionsServices?.value);
		getSpecialistOptions(Number(selectedOptionsServices?.value))
			.then((res) => setSelectOptionsSpecialists(res))
			.catch(() =>
				console.log("Произошла ошибка загрузки Options Specialists"),
			);
	}, [selectedOptionsServices]);

	const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setCreationStatus(true);
		const customer: CustomerCreate = {
			id: Date.now(),
			name: formData.name,
			phone: formData.phone,
			email: "",
			age: null,
			avatar_url: "",
			is_delete: false,
		};
		const newAppointment: IAppointmentCreate = {
			canceled: false,
			customer_id: 0,
			date: formData.date,
			id: formData.id,
			notes: "",
			service_id: formData.service_id,
			specialist_id: formData.specialist_id,
		};
		try {
			try {
				const existingCustomer = await getPersonalByPhone(
					formData.phone,
					"customers",
				);

				if (existingCustomer[0].is_delete) {
					newAppointment.customer_id = Number(existingCustomer[0].id);
					recoveryPersonal(existingCustomer[0].id, "customers");
					console.log("Пользователь с таким телефоном восстановлен");
				}
				newAppointment.customer_id = Number(existingCustomer[0].id);
				console.log("Пользователь с таким телефоном уже существует");
			} catch (error) {
				try {
					const newCustomer = await createNewPersonal(customer, "customers");
					newAppointment.customer_id = Number(newCustomer.id);
					console.log(`Новый ${newCustomer} создан`);
				} catch (error) {
					console.log("Нового клиента создать не удалось");
				}
			}

			await createNewAppointmen(newAppointment);
			setCreationStatus(false);
			setSelectedOptionsServices(null);
			setSelectedOptionsSpecialists(null);
			setFormData({
				id: Date.now(),
				name: "",
				service_id: 0,
				phone: "",
				date: "",
				specialist_id: 0,
			});
			getActiveAppointmens();
		} catch (error) {
			alert("Error while creating new appointment");
		}
	};

	const handleChange = (
		e: ChangeEvent<HTMLInputElement> | ChangeEvent<HTMLSelectElement>,
	) => {
		const { name, value } = e.target;
		setFormData((prevData) => {
			return { ...prevData, [name]: value };
		});
	};
	const handleChangeSelect = (
		selected: ISelectOptional | null,
		selectName: string,
	) => {
		switch (selectName) {
			case "services":
				setSelectedOptionsServices(selected);
				setSelectedOptionsSpecialists(null);
				const valueServices = Number(selected?.value) || 0;
				setFormData((prevData) => {
					return {
						...prevData,
						service_id: valueServices,
					};
				});
				break;
			case "specialists":
				setSelectedOptionsSpecialists(selected);
				setFormData((prevData) => {
					return {
						...prevData,
						specialist_id: Number(selected?.value),
					};
				});
				break;
		}
	};
	return (
		<form className="caform" onSubmit={handleSubmit}>
			<div className="caform__title">Create new appointment</div>
			<label htmlFor="name">
				Name<span>*</span>
			</label>
			<input
				type="text"
				name="name"
				id="name"
				placeholder="User name"
				onChange={handleChange}
				value={formData.name}
				required
			/>

			<label htmlFor="service">
				Service<span>*</span>
			</label>
			<Select
				name="services"
				styles={customSelectStyle}
				options={selectOptionsServices}
				value={selectedOptionsServices}
				onChange={(selected) => handleChangeSelect(selected, "services")}
				placeholder="-- Select a services --"
				noOptionsMessage={() => "Нет доступных вариантов"}
			/>
			<label htmlFor="specialists">
				Specialists<span>*</span>
			</label>
			<Select
				name="specialists"
				styles={customSelectStyle}
				options={selectOptionsSpecialists}
				value={selectedOptionsSpecialist}
				onChange={(selected) => handleChangeSelect(selected, "specialists")}
				placeholder="-- Select a services --"
				noOptionsMessage={() => "Нет доступных вариантов"}
			/>
			<label htmlFor="phone">
				Phone number<span>*</span>
			</label>
			<input
				type="tel"
				name="phone"
				id="phone"
				placeholder="+7 900 000 00 00"
				pattern="^\++[0-9]{1} [0-9]{3} [0-9]{3} [0-9]{2} [0-9]{2}"
				title="Format should be +7 900 000 00 00"
				required
				value={formData.phone}
				onChange={handleChange}
			/>

			<label htmlFor="date">
				Date<span>*</span>
			</label>
			<input
				type="text"
				name="date"
				id="date"
				placeholder="DD/MM/YYYY HH:mm"
				pattern="^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$"
				title="Format should be DD/MM/YYYY HH:mm"
				required
				value={formData.date}
				onChange={handleChange}
			/>
			<button disabled={creationStatus}>Create</button>
		</form>
	);
}

export default CAForm;
