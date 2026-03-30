import "./modal.scss";
import Portal from "../portal/Portal";
import { useEffect, useRef, useState } from "react";
import { CSSTransition } from "react-transition-group";
import useCustomersStore from "../../context/customerAndSpecialistsStore/customersAndSpecialistsStore";
import useCustomerService from "../../services/CustomerAndSpecialistService";
import { Params, useParams } from "react-router-dom";

interface IModalProps {
	handleClose: (state: boolean) => void;
	selectedId: number | string;
	isOpen: boolean;
}

function CancelModalCS({ handleClose, selectedId, isOpen }: IModalProps) {
	const nodeRef = useRef<HTMLDivElement>(null); //просто ссылка
	const cancelStatusRef = useRef<boolean | null>(null);
	// const nodeRef = useRef<number | null>(null); // мутабельный элемент
	const [btnDisabled, setBtnDisabled] = useState<boolean>(false);
	const [cancelStatus, setCancelStatus] = useState<boolean | null>(null);
	const { personal } = useParams<Params>();
	console.log(`Personal сейчас${personal}`);

	const { getCustomers, deletePersonal, getSpecialists } = useCustomerService();

	const changeCustomers = useCustomersStore((state) => state.changeCustomers);

	const closeModal = () => {
		handleClose(false);
		// setCancelStatus(null);
		// setBtnDisabled(false);
		if (cancelStatus || cancelStatusRef.current) {
			if (personal === "customers") {
				getCustomers()
					.then((res) => changeCustomers(res))
					.catch(() => {
						console.log("Не удалось загрузить список клиентов");
					});
			} else {
				getSpecialists()
					.then((res) => changeCustomers(res))
					.catch(() => {
						console.log("Не удалось загрузить список клиентов");
					});
			}
		}
	};

	const closeModalOnEscapeKey = (event: KeyboardEvent): void => {
		if (event.key === "Escape") {
			closeModal();
		}
	};

	const cancelCustomer = (id: number | string) => {
		setBtnDisabled(true);
		deletePersonal(id, personal)
			.then(() => {
				setCancelStatus(true);
				console.log(`в момент запроса cancelStatus: ${cancelStatus}`);
			})
			.catch(() => {
				setCancelStatus(false);
				setBtnDisabled(false);
			});
	};

	useEffect(() => {
		cancelStatusRef.current = cancelStatus;
	}, [cancelStatus]);

	useEffect(() => {
		document.body.addEventListener("keydown", closeModalOnEscapeKey);
		console.log(`в useEffect cancelStatus: ${cancelStatus}`);
		return () => {
			document.body.removeEventListener("keydown", closeModalOnEscapeKey);
		};
	}, [handleClose]);

	return (
		<Portal>
			<CSSTransition
				in={isOpen}
				timeout={{ enter: 500, exit: 500 }}
				unmountOnExit
				classNames="modal"
				nodeRef={nodeRef}
			>
				<div className="modal" ref={nodeRef}>
					<div className="modal__body">
						<span className="modal__title">
							Are you sure you want to delete the{" "}
							{personal?.slice(0, personal?.length - 1)}?#{selectedId}
						</span>
						<div className="modal__btns">
							<button
								className="modal__ok"
								disabled={btnDisabled}
								onClick={() => cancelCustomer(selectedId)}
							>
								Ok
							</button>
							<button className="modal__close" onClick={() => closeModal()}>
								Close
							</button>
						</div>
						<div className="modal__status">
							{cancelStatus === null
								? ""
								: cancelStatus
									? "Success"
									: "Error, please try again"}
						</div>
					</div>
				</div>
			</CSSTransition>
		</Portal>
	);
}

export default CancelModalCS;
