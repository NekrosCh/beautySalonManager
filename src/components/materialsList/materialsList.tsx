import useMaterialsStore from "../../context/materials/materialsContext";
import { useMaterialsService } from "../../services/MaterialsService";
import MaterialsItem from "../materialsItem/materialsItem";
import Error from "../error/Error";
import Spinner from "../spinner/Spinner";
import React, { useEffect, useState } from "react";
import { IMaterial } from "../../shared/interfaces/materials.interface";
import { loadingStatusOptions } from "../../hooks/http.hook";

function MaterialsList() {
	const { getMaterials } = useMaterialsService();
	const materials = useMaterialsStore((state) => state.materials);
	const changeMaterials = useMaterialsStore((state) => state.changeMaterials);
	const [loadingStatus, setLoadingStatus] =
		useState<loadingStatusOptions>("idle");

	useEffect(() => {
		loadMaterials();
	}, []);

	const loadMaterials = () => {
		setLoadingStatus("loading");
		getMaterials()
			.then((res) => {
				changeMaterials(res);
				setLoadingStatus("idle");
			})
			.catch((e) => {
				console.log(e);
				setLoadingStatus("error");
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
