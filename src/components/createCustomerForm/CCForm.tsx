import "./ccform.scss";
import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import useCustomerService from "../../services/CustomerAndSpecialistService";
import { ICustomer } from "../../shared/interfaces/customer.interface";
import useCustomersStore from "../../context/customerAndSpecialistsStore/customersAndSpecialistsStore";
import { ISpecialist } from "../../shared/interfaces/specialist.interface";
import { TypePeople } from "../customersList/CustomersList";
import { Optional } from "utility-types";
import Select from "react-select";
import { useServicesService } from "../../services/ServicesService";
import { IServicesOptional } from "../../shared/interfaces/services.interface";
import { customSelectStyle } from "../../utils/selectStyle";
import useAppointmentService from "../../services/AppointmentService";

interface IFormData extends ICustomer, ISpecialist {}

export type FormData = Optional<IFormData, "email" | "age">;

function CCForm({ type }: { type: TypePeople }) {
	const {
		getCustomer,
		createNewCustomer,
		getCustomers,
		getSpecialist,
		getSpecialists,
		createNewSpecialist,
	} = useCustomerService();
	const { addOldCustomerServices } = useAppointmentService();
	const changeCustomers = useCustomersStore((state) => state.changeCustomers);
	const [formData, setFormData] = useState<FormData>({
		name: "",
		services: [],
		phone: "",
		id: "",
		email: "",
		age: "",
	});

	const { getServicesOptinal } = useServicesService();
	const [customerAlredy, setCustomerAlredy] = useState<boolean>(false);

	const [creationStatus, setCreationStatus] = useState<boolean>(false);

	const [selectOptions, setSelectOptions] = useState<IServicesOptional[]>([]);

	const [selectedOptions, setSelectedOptions] = useState<IServicesOptional[]>(
		[]
	);

	useEffect(() => {
		getServicesOptinal()
			.then((res) => setSelectOptions(res))
			.catch(() => console.log("Произошла ошибка загрузки Options"));
	}, []);

	const handleSubmit = (e: FormEvent<HTMLFormElement>, type: TypePeople) => {
		e.preventDefault();
		setCreationStatus(true);
		switch (type) {
			case "customers":
				if (formData.email && formData.age) {
					const customer: ICustomer = {
						id: +formData.phone.replace(/\D/g, ""),
						name: formData.name,
						services: formData.services,
						phone: formData.phone,
						email: formData.email,
						age: formData.age,
					};
					getCustomer(formData.phone.replace(/\D/g, ""))
						.then(() => {
							setCreationStatus(false);
							setCustomerAlredy(true);
							console.log("Пользователь с таким телефоном уже существует");
						})
						.catch(() => {
							addOldCustomerServices(customer.id)
								.then((res) => {
									customer.services = res;
									setCustomerAlredy(false);
									createNewCustomer(customer)
										.then(() => {
											setCreationStatus(false);
											setFormData({
												name: "",
												services: [],
												phone: "",
												id: "",
												email: "",
												age: "",
											});
											getCustomers()
												.then((res) => changeCustomers(res))
												.catch(() => {
													console.log("Не удалось загрузить список клиентов");
												});
										})
										.catch(() => {
											alert("Error while creating new customer");
										});
								})
								.catch(() => {
									console.log("Не удалось добавить сервисы");
								});
						});
				}
				break;
			case "specialists":
				const specialist = {
					id: +formData.phone.replace(/\D/g, ""),
					name: formData.name,
					services: formData.services,
					phone: formData.phone,
				};
				getSpecialist(formData.phone.replace(/\D/g, ""))
					.then(() => {
						setCreationStatus(false);
						setCustomerAlredy(true);
						console.log("Специалист с таким телефоном уже существует");
					})
					.catch(() => {
						setCustomerAlredy(false);
						createNewSpecialist(specialist)
							.then(() => {
								setCreationStatus(false);
								setSelectedOptions([]);
								setFormData({
									name: "",
									services: [],
									phone: "",
									id: "",
								});
								getSpecialists()
									.then((res) => changeCustomers(res))
									.catch(() => {
										console.log("Не удалось загрузить список специалистов");
									});
							})
							.catch(() => {
								alert("Error while creating new specialist");
							});
					});
				break;
		}
	};

	const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setFormData((prevData) => {
			return { ...prevData, [name]: value };
		});
	};

	const handleChangeSelect = (selected: readonly IServicesOptional[]) => {
		setSelectedOptions(selected ? [...selected] : []);
		const valueServices = selected.map((option) => option.value);
		setFormData((prevData) => {
			return { ...prevData, services: valueServices };
		});
	};

	return (
		<form className="caform" onSubmit={(e) => handleSubmit(e, type)}>
			<div className="caform__title">
				Create new {type.slice(0, type.length - 1)}
			</div>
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

			{type === "customers" ? (
				<>
					<label htmlFor="age">
						Age<span>*</span>
					</label>
					<input
						type="text"
						name="age"
						id="age"
						placeholder="Age"
						onChange={handleChange}
						value={formData.age}
						required
					/>
				</>
			) : null}

			{type === "specialists" ? (
				<>
					<label htmlFor="services">
						Services<span>*</span>
					</label>
					<Select
						isMulti
						styles={customSelectStyle}
						options={selectOptions}
						value={selectedOptions}
						onChange={handleChangeSelect}
						placeholder="-- Select a services --"
						noOptionsMessage={() => "Нет доступных вариантов"}
					/>
				</>
			) : null}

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

			{type === "customers" ? (
				<>
					<label htmlFor="email">
						Email<span>*</span>
					</label>
					<input
						type="email"
						name="email"
						id="email"
						placeholder="email@gmail.com"
						title="Format should be email@gmail.com"
						required
						value={formData.email}
						onChange={handleChange}
					/>
				</>
			) : null}

			<button disabled={creationStatus}>Create</button>

			{customerAlredy
				? `A ${type.slice(
						0,
						type.length - 1
				  )} with this phone number already exists`
				: null}
		</form>
	);
}

export default CCForm;
