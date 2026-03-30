import "./changePDmodal.scss";
import { ChangeEvent, FormEvent, useEffect, useRef, useState } from "react";
import { ISelectOptional } from "../../shared/interfaces/services.interface";
import Portal from "../portal/Portal";
import { CSSTransition } from "react-transition-group";
import useCustomerService from "../../services/CustomerAndSpecialistService";
import { useServicesService } from "../../services/ServicesService";
import { customSelectStyle } from "../../utils/selectStyle";
import { FormData } from "../createCustomerForm/CCForm";
import { TypePeople } from "../customersList/CustomersList";
import Select from "react-select";
import useCustomersStore from "../../context/customerAndSpecialistsStore/customersAndSpecialistsStore";
import { isCustomer } from "../customerItem/CustomerItem";

interface IChangePDModal {
	personalId: string | undefined;
	type: TypePeople;
	isOpen: boolean;
	handleClose: (value: boolean) => void;
}

type changeFormData = Omit<FormData, "id">;

function ChangePersonalDataModal({
	type,
	isOpen,
	personalId,
	handleClose,
}: IChangePDModal) {
	const { customer, changeCustomer } = useCustomersStore();
	const { getCustomer, getSpecialist, changePersonal } = useCustomerService();
	const { getServicesOptinal } = useServicesService();
	const [changeStatus, setChangeStatus] = useState<boolean | null>(null);
	const changeStatusRef = useRef<boolean | null>(null);
	const [btnDisabled, setBtnDisabled] = useState<boolean>(false);

	const [selectOptions, setSelectOptions] = useState<ISelectOptional[]>([]);

	const [selectedOptions, setSelectedOptions] = useState<ISelectOptional[]>([]);

	const nodeRef = useRef<HTMLDivElement>(null);
	const [formData, setFormData] = useState<changeFormData>({
		name: customer?.name || "",
		services: customer?.services || [],
		phone: customer?.phone || "",
		email: "",
		age: null,
	});

	useEffect(() => {
		getServicesOptinal()
			.then((res) => {
				setSelectOptions(res);
				if (customer?.services.length) {
					setSelectedOptions(
						customer?.services.map((item) => ({
							value: item.id,
							label: item.name,
						})),
					);
				}
			})
			.catch(() => {
				console.log("Произошла ошибка загрузки Options");
			});
	}, []);
	useEffect(() => {
		if (type === "customers" && isCustomer(customer)) {
			setFormData((prev) => ({
				...prev,
				age: customer.age,
				email: customer.email,
			}));
		}
	}, []);

	const handleSubmit = (e: FormEvent<HTMLFormElement>, type: TypePeople) => {
		e.preventDefault();
		setBtnDisabled(true);
		switch (type) {
			case "customers":
				const editCustomer = {
					email: formData.email || "",
					age: formData.age || "",
					name: formData.name,
					phone: formData.phone,
				};
				changePersonal(personalId, editCustomer, "customers")
					.then(() => {
						console.log(`Customer ${formData.name} change`);
						setChangeStatus(true);
						setBtnDisabled(false);
					})
					.catch(() => {
						console.log(`Customer ${formData.name} no change`);
						setBtnDisabled(false);
						setChangeStatus(false);
					});
				break;
			case "specialists":
				const editSpecialists = {
					name: formData.name,
					phone: formData.phone,
				};
				changePersonal(
					personalId,
					editSpecialists,
					"specialists",
					formData.services,
				)
					.then(() => {
						console.log(`Specialist ${formData.name} change`);
						setChangeStatus(true);
						setBtnDisabled(false);
					})
					.catch(() => {
						setBtnDisabled(false);
						setChangeStatus(false);
						console.log(`Specialist ${formData.name} no change`);
					});
				break;
		}
	};

	const closeModal = () => {
		handleClose(false);
		setChangeStatus(null);
		if (changeStatus || changeStatusRef.current) {
			switch (type) {
				case "customers":
					getCustomer(personalId)
						.then((res) => changeCustomer(res))
						.catch(() => {
							console.log("Что то пошло не так");
						});
					break;
				case "specialists":
					getSpecialist(personalId)
						.then((res) => changeCustomer(res))
						.catch(() => {
							console.log("Что то пошло не так");
						});
			}
		}
	};

	const closeModalOnEscapeKey = (event: KeyboardEvent): void => {
		if (event.key === "Escape") {
			closeModal();
		}
	};
	useEffect(() => {
		document.body.addEventListener("keydown", closeModalOnEscapeKey);
		return () => {
			document.body.removeEventListener("keydown", closeModalOnEscapeKey);
		};
	}, [handleClose]);

	useEffect(() => {
		changeStatusRef.current = changeStatus;
	}, [changeStatus]);

	const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setFormData((prevData) => {
			return { ...prevData, [name]: value };
		});
	};

	const handleChangeSelect = (selected: readonly ISelectOptional[]) => {
		setSelectedOptions(selected ? [...selected] : []);
		const valueServices = selected.map((option) => ({
			id: Number(option.value),
			name: option.label,
		}));
		setFormData((prevData) => {
			return { ...prevData, services: valueServices };
		});
	};

	return (
		<Portal>
			<CSSTransition
				in={isOpen}
				timeout={{ enter: 500, exit: 500 }}
				unmountOnExit
				classNames="modalCPD"
				nodeRef={nodeRef}
			>
				<div className="modalCPD" ref={nodeRef}>
					<div className="modalCPD__body">
						<form className="cpdform" onSubmit={(e) => handleSubmit(e, type)}>
							<div className="cpdform__title">
								Change {type.slice(0, type.length - 1)}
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
										value={formData.age || ""}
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

							<button disabled={btnDisabled}>Change Data</button>
						</form>
						<div className="modalCPD__status">
							{changeStatus === null
								? ""
								: changeStatus
									? "Success"
									: "Error, please try again"}
						</div>
						<button
							className="modalCPD__close"
							onClick={() => closeModal()}
						></button>
					</div>
				</div>
			</CSSTransition>
		</Portal>
	);
}

export default ChangePersonalDataModal;
