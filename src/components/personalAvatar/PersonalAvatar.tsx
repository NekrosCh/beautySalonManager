import BtnX from "../ui/btnX/btnX";
import Spinner from "../spinner/Spinner";
import { ChangeEvent, useRef, useState } from "react";
import avatarImg from "../../images/avatar.png";
import { useSupabaseStorage } from "../../libs/supabase/storage";
import "./personalAvatar.scss";
import { TypePeople } from "../customersList/CustomersList";
interface IAvatarProps {
	personalId: string | undefined;
	baseAvatarUrl: string | undefined;
	type: TypePeople;
}

function PersonalAvatar({ personalId, baseAvatarUrl, type }: IAvatarProps) {
	const { uploadAvatar, deleteAvatar } = useSupabaseStorage();
	const [avatarUrl, setAvatarUrl] = useState<string | undefined>(baseAvatarUrl);
	const inputRef = useRef<HTMLInputElement>(null);
	const [deleteBtnStatus, setDeleteBtnStatus] = useState<boolean>(
		Boolean(baseAvatarUrl),
	);
	const [deleteBtnVisible, setDeleteBtnVisible] = useState<boolean>(false);
	const [loadingStatus, setLoadingStatus] = useState<boolean>(false);

	// useEffect(() => {
	// 	loadAvatar();
	// }, []);

	// const loadAvatar = () => {
	// 	if (personalId) {
	// 		setLoadingStatus(true);
	// 		getPersonalAvatarUrl(personalId)
	// 			.then((url) => {
	// 				setLoadingStatus(false);
	// 				setAvatarUrl(url);
	// 				if (url) {
	// 					setDeleteBtnStatus(true);
	// 				}
	// 			})
	// 			.catch(() => {
	// 				console.log(`Не удалось загрузить аватар`);
	// 				setLoadingStatus(false);
	// 			})
	// 			.finally(() => {
	// 				setLoadingStatus(false);
	// 			});
	// 	}
	// };

	const inputOpen = () => {
		if (inputRef.current) {
			inputRef.current.click();
		}
	};

	const changeInputUploadAvatar = (
		e: ChangeEvent<HTMLInputElement>,
		personalId: string | undefined,
	) => {
		const fileAvatar = e.target.files?.[0];

		if (!fileAvatar) {
			console.log(`Файл аватара не выбран`);
			return;
		}

		console.log(
			`Выбран файл: ${fileAvatar.name}; размером: ${fileAvatar.size}; тип: ${fileAvatar.type} `,
		);

		if (!fileAvatar.type.startsWith("image/")) {
			alert("Пожалуйста, выберите изображение (JPEG, PNG, GIF)");
			return;
		}

		if (fileAvatar.size > 5 * 1024 * 1024) {
			alert("Размер файла не должен превышать 5MB");
			return;
		}

		if (fileAvatar && personalId) {
			setLoadingStatus(true);
			uploadAvatar(personalId, fileAvatar, type)
				.then((res) => {
					setAvatarUrl(res);
					setDeleteBtnStatus(true);
					alert("Аватар успешно обновлен!");
				})
				.catch(() => {
					console.log("Произошла ошибка при загрузке аватара");
					alert("Ошибка при загрузке аватара");
				})
				.finally(() => {
					setLoadingStatus(false);
					e.target.value = "";
				});
		}
	};

	const deleteAvatars = () => {
		if (personalId) {
			deleteAvatar(personalId, type).then(() => {
				setAvatarUrl("");
				setDeleteBtnStatus(false);
			});
		}
	};

	const visibleBtnDelete = () => {
		if (deleteBtnStatus) {
			setDeleteBtnVisible(true);
		}
	};

	const invisibleBtnDelete = () => {
		if (deleteBtnStatus) {
			setDeleteBtnVisible(false);
		}
	};

	return (
		<div
			className="CPAvatar"
			onMouseEnter={visibleBtnDelete}
			onMouseLeave={invisibleBtnDelete}
		>
			{loadingStatus ? (
				<Spinner />
			) : (
				<img src={avatarUrl || avatarImg} alt="avatar" onClick={inputOpen} />
			)}

			<input
				type="file"
				ref={inputRef}
				accept="image/*"
				className="hidden"
				onChange={(event) => changeInputUploadAvatar(event, personalId)}
			></input>
			{deleteBtnVisible ? (
				<BtnX className="btnX__avatar" eventClick={deleteAvatars} />
			) : null}
		</div>
	);
}

export default PersonalAvatar;
