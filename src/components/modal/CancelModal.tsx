import "./modal.scss";
import Portal from "../portal/Portal";
import { useEffect, useRef, useContext, useState } from "react";
import { CSSTransition } from "react-transition-group";
import useAppointmentService from "../../services/AppointmentService";
import { AppointmentContext } from "../../context/appointmens/AppointmensContext";

interface IModalProps {
	handleClose: (state: boolean) => void;
	selectedId: number | string;
	isOpen: boolean;
}

function CancelModal({ handleClose, selectedId, isOpen }: IModalProps) {
	const nodeRef = useRef<HTMLDivElement>(null); //просто ссылка
	const cancelStatusRef = useRef<boolean | null>(null);
	// const nodeRef = useRef<number | null>(null); // мутабельный элемент
	const [btnDisabled, setBtnDisabled] = useState<boolean>(false);
	const [cancelStatus, setCancelStatus] = useState<boolean | null>(null);
	const { patchCanceledAppointmens } = useAppointmentService();
	const { getActiveAppointmens } = useContext(AppointmentContext);

	const closeModal = () => {
		handleClose(false);
		if (cancelStatus || cancelStatusRef.current) {
			getActiveAppointmens();
		}
	};

	const closeModalOnEscapeKey = (event: KeyboardEvent): void => {
		if (event.key === "Escape") {
			closeModal();
		}
	};

	const cancelAppointmens = (id: number | string) => {
		setBtnDisabled(true);
		patchCanceledAppointmens(Number(id))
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
							Are you sure you want to delete the appointment?#{selectedId}
						</span>
						<div className="modal__btns">
							<button
								className="modal__ok"
								disabled={btnDisabled}
								onClick={() => cancelAppointmens(selectedId)}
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

export default CancelModal;
