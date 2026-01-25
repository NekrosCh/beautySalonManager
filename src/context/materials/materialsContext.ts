import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import { IMaterial } from "../../shared/interfaces/materials.interface";

interface IMaterialsStore {
	materials: IMaterial[];
	changeMaterials: (newMaterials: IMaterial[]) => void;
}

const useMaterialsStore = create<IMaterialsStore>()(
	devtools(
		immer((set) => ({
			materials: [],
			changeMaterials: (newMaterials) =>
				set((state) => {
					state.materials = newMaterials;
				}),
		}))
	)
);

export default useMaterialsStore;
