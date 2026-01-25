import useMaterialsStore from "../../context/materials/materialsContext";
import { useMaterialsService } from "../../services/MaterialsService";
import MaterialsItem from "../materialsItem/materialsItem";
import Error from "../error/Error";
import Spinner from "../spinner/Spinner";
import React, { useEffect } from "react";
import { IMaterial } from "../../shared/interfaces/materials.interface";

function MaterialsList() {
	const { getMaterials, loadingStatus } = useMaterialsService();
	const materials = useMaterialsStore((state) => state.materials);
	const changeMaterials = useMaterialsStore((state) => state.changeMaterials);

	useEffect(() => {
		loadMaterials();
	}, []);

	const loadMaterials = () => {
		getMaterials()
			.then((res) => changeMaterials(res))
			.catch((e) => {
				console.log(e);
			});
	};

	if (loadingStatus === "loading") {
		return <Spinner />;
	} else if (loadingStatus === "error") {
		return (
			<>
				<Error />
				<button className="schedule__reload" onClick={loadMaterials}>
					Try to reload
				</button>
			</>
		);
	}

	const renderMaterials = (materials: IMaterial[]) => {
		return materials?.map((material): React.ReactNode => {
			return <MaterialsItem key={material.id} {...material} />;
		});
	};

	return (
		<>
			{materials.length ? (
				renderMaterials(materials)
			) : (
				<div>There were no clients at this time.</div>
			)}
		</>
	);
}

export default MaterialsList;
