import { TypePeople } from "../../components/customersList/CustomersList";
import useCustomerService from "../../services/CustomerAndSpecialistService";
import { supabase } from "./client";

const BUCKET_NAME = "personal-avatars";

export const useSupabaseStorage = () => {
	const { updatePersonal } = useCustomerService();
	const uploadAvatar = async (
		personalId: string,
		file: File,
		type: TypePeople,
	): Promise<string> => {
		try {
			//
			await deleteAvatar(personalId, type);

			const fileExt = file.name.split(".").pop();
			const fileName = `${personalId}_${Date.now()}.${fileExt}`;

			const { data, error } = await supabase.storage
				.from(BUCKET_NAME)
				.upload(fileName, file, {
					upsert: true,
				});

			if (error) {
				console.error("Ошибка загрузки:", error);
				throw error;
			}

			console.log("Файл успешно загружен в Storage:", data);

			const {
				data: { publicUrl },
			} = supabase.storage.from(BUCKET_NAME).getPublicUrl(fileName);

			console.log("Публичная ссылка:", publicUrl);

			await updatePersonal(personalId, type, { avatar_url: publicUrl });

			return publicUrl;
		} catch (error) {
			console.error("Полная ошибка загрузки аватара:", error);
			throw error;
		}
	};

	const getPersonalAvatarUrl = async (
		personalId: string,
	): Promise<string | null> => {
		try {
			const { data: files, error } = await supabase.storage
				.from(BUCKET_NAME)
				.list();
			if (error) {
				console.error("Ошибка получения списка файлов:", error);
				return null;
			}

			const avatarFile = files.find((file) =>
				file.name.startsWith(`${personalId}_`),
			);

			if (!avatarFile) {
				console.log(`Аватар не найден для пользователя:${personalId}`);
				return null;
			}

			const {
				data: { publicUrl },
			} = supabase.storage.from(BUCKET_NAME).getPublicUrl(avatarFile.name);

			return publicUrl;
		} catch (error) {
			console.error("Ошибка получения аватара:", error);
			return null;
		}
	};

	const deleteAvatar = async (
		personalId: string,
		type: TypePeople,
	): Promise<void> => {
		try {
			const { data: files, error: errorList } = await supabase.storage
				.from(BUCKET_NAME)
				.list();
			if (errorList) {
				console.error("Ошибка получения списка файлов:", errorList);
			}

			const deleteAvatarFile = files?.find((file) =>
				file.name.startsWith(`${personalId}_`),
			);

			if (deleteAvatarFile) {
				const { error: errorDelete } = await supabase.storage
					.from(BUCKET_NAME)
					.remove([deleteAvatarFile.name]);

				if (errorDelete) {
					console.warn("Не удалось удалить старые файлы:", errorDelete);
				} else {
					console.log("Старый аватар удален");
					await updatePersonal(personalId, type, { avatar_url: "" });
				}
			} else {
				console.log(`Аватар не найден для пользователя:${personalId}`);
			}
		} catch (error) {
			console.error("Ошибка удаления аватара:", error);
			throw error;
		}
	};

	return {
		uploadAvatar,
		getPersonalAvatarUrl,
		deleteAvatar,
	};
};
