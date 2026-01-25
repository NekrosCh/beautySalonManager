import "./btnX.scss";

interface IPropsBtn {
	className?: string;
	eventClick: () => void;
}

export default function BtnX({ className, eventClick }: IPropsBtn) {
	return <button className={`btnX ${className}`} onClick={eventClick}></button>;
}
