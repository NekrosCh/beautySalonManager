import "./caform.scss";
import useAppointmentService from "../../services/AppointmentService";
import { ChangeEvent, FormEvent, useState, useContext, useEffect } from "react";
import { IAppointment } from "../../shared/interfaces/appointment.interface";
import { AppointmentContext } from "../../context/appointmens/AppointmensContext";
import useCustomerService from "../../services/CustomerAndSpecialistService";
import { ICustomer } from "../../shared/interfaces/customer.interface";
import Select from "react-select";
import { useServicesService } from "../../services/ServicesService";
import { IServicesOptional } from "../../shared/interfaces/services.interface";
import { customSelectStyle } from "../../utils/selectStyle";

function CAForm() {
	const { createNewAppointmen, addOldCustomerServices } =
		useAppointmentService();
	const { getServicesOptinal } = useServicesService();
	const { getSpecialistOptions } = useCustomerService();
	const { getActiveAppointmens } = useContext(AppointmentContext);
	const { getCustomer, createNewCustomer, editCustomerServices } =
		useCustomerService();
	const [formData, setFormData] = useState<IAppointment>({
		name: "",
		service: {
			name: "",
			specialist: {
				name: "",
				id: "",
			},
		},
		phone: "",
		date: "",
		canceled: false,
		id: Date.now(),
	});

	const [creationStatus, setCreationStatus] = useState<boolean>(false);
	const [selectOptionsServices, setSelectOptionsService] = useState<
		IServicesOptional[]
	>([]);
	const [selectedOptionsServices, setSelectedOptionsServices] =
		useState<IServicesOptional | null>(null);

	const [selectOptionsSpecialists, setSelectOptionsSpecialists] = useState<
		IServicesOptional[]
	>([]);
	const [selectedOptionsSpecialist, setSelectedOptionsSpecialists] =
		useState<IServicesOptional | null>(null);

	useEffect(() => {
		getServicesOptinal()
			.then((res) => setSelectOptionsService(res))
			.catch(() => console.log("Произошла ошибка загрузки Options"));
	}, []);

	useEffect(() => {
		getSpecialistOptions(selectedOptionsServices?.value)
			.then((res) => setSelectOptionsSpecialists(res))
			.catch(() => console.log("Произошла ошибка загрузки Options"));
	}, [selectedOptionsServices]);

	const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setCreationStatus(true);
		const customer: ICustomer = {
			id: +formData.phone.replace(/\D/g, ""),
			name: formData.name,
			services: [formData.service.name],
			phone: formData.phone,
			email: "",
			age: "",
		};
		getCustomer(formData.phone.replace(/\D/g, ""))
			.then(() => {
				console.log("Пользователь с таким телефоном уже существует");
			})
			.catch(() => {
				addOldCustomerServices(customer.id)
					.then((res) => {
						if (res) {
							const allService = new Set([...customer.services, ...res]);
							customer.services = Array.from(allService);
						}
						createNewCustomer(customer)
							.then(() => {
								console.log("Новый клиент создан");
							})
							.catch(() => {
								console.log("Нового клиента создать не удалось");
							});
					})
					.catch(() => {
						console.log(`Не удалось получить старые данные`);
					});
			});

		createNewAppointmen(formData)
			.then(() => {
				editCustomerServices(formData.service.name, customer.id)
					.then(() => {
						console.log(`Изменения сервиса выполнены`);
					})
					.catch(() => {
						console.log(`Изменения сервиса не удалось`);
					});
				setCreationStatus(false);
				setSelectedOptionsServices(null);
				setSelectedOptionsSpecialists(null);
				setFormData({
					name: "",
					service: {
						name: "",
						specialist: {
							name: "",
							id: "",
						},
					},
					phone: "",
					date: "",
					canceled: false,
					id: Date.now(),
				});
				getActiveAppointmens();
			})
			.catch(() => {
				alert("Error while creating new appointment");
			});
	};

	const handleChange = (
		e: ChangeEvent<HTMLInputElement> | ChangeEvent<HTMLSelectElement>
	) => {
		const { name, value } = e.target;
		setFormData((prevData) => {
			return { ...prevData, [name]: value };
		});
	};
	const handleChangeSelect = (
		selected: IServicesOptional | null,
		selectName: string
	) => {
		switch (selectName) {
			case "services":
				setSelectedOptionsServices(selected);
				setSelectedOptionsSpecialists(null);
				const valueServices = selected?.value || "";
				setFormData((prevData) => {
					return {
						...prevData,
						service: {
							name: valueServices,
							specialist: {
								id: "",
								name: "",
							},
						},
					};
				});
				break;
			case "specialists":
				setSelectedOptionsSpecialists(selected);
				setFormData((prevData) => {
					return {
						...prevData,
						service: {
							...prevData.service,
							specialist: {
								id: selected?.value || "",
								name: selected?.label || "",
							},
						},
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
