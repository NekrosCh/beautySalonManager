import { ChangeEvent, FormEvent, useState } from "react";
import "./managerSignIn.scss";
import { useUsersService } from "../../services/UsersService";
import { IManagersData } from "../../shared/interfaces/users.interface";

interface IManagerSignInProps {
	signInTrue: () => void;
}

const ManagerSignIn = ({ signInTrue }: IManagerSignInProps) => {
	const { getUser } = useUsersService();

	const [managersData, setManagersData] = useState<IManagersData>({
		login: "",
		password: "",
	});

	const [loginStatus, setLoginStatus] = useState<"success" | "error" | null>(
		null,
	);
	const [btnStatus, setBtnStatus] = useState<boolean>(false);

	const inputChange = (e: ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		setManagersData((prevData) => ({ ...prevData, [name]: value }));
	};

	const managerAuthorization = (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		setBtnStatus(true);
		getUser(managersData.login)
			.then((res) => {
				if (
					res &&
					res.login === managersData.login &&
					res.password === managersData.password
				) {
					sessionStorage.setItem("adminSignIn", "true");
					setLoginStatus("success");
					setTimeout(() => {
						signInTrue();
						setBtnStatus(false);
					}, 1000);
				} else {
					setLoginStatus("error");
					setBtnStatus(false);
				}
			})
			.catch(() => {
				console.log("Ошибка связи");
				setLoginStatus("error");
				setBtnStatus(false);
			});
	};

	return (
		<>
			<div className="singIn">
				<form className="singIn__form" onSubmit={managerAuthorization}>
					<div className="singIn__form-title">Manager sign in</div>
					<label htmlFor="name">
						Name<span>*</span>
					</label>
					<input
						type="text"
						id="login"
						name="login"
						placeholder="Login"
						onChange={inputChange}
						value={managersData.login}
						required
					/>
					<label htmlFor="password">
						Password<span>*</span>
					</label>
					<input
						type="password"
						id="name"
						name="password"
						onChange={inputChange}
						value={managersData.password}
						placeholder="Password"
						required
					/>
					<button disabled={btnStatus}>Sign in</button>
					<div className="singIn__status">
						{loginStatus === null
							? ""
							: loginStatus === "success"
								? "Вход выполнен"
								: loginStatus === "error"
									? "Неправильный логин или пароль"
									: ""}
					</div>
				</form>
			</div>
		</>
	);
};

export default ManagerSignIn;
