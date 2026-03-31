import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import { ICustomer } from "../../shared/interfaces/customer.interface";
import { ISpecialist } from "../../shared/interfaces/specialist.interface";

interface ICustomerStore {
	customer: ICustomer | ISpecialist | null;
	customers: ICustomer[] | ISpecialist[] | [];
	// loadingStatus: "loading" | "idle" | "error";
	// changeStatus: (newStatus: "loading" | "idle" | "error") => void;
	changeCustomer: (newCustomer: ICustomer | ISpecialist) => void;
	changeCustomers: (newCustomers: ICustomer[] | ISpecialist[]) => void;
}

const useCustomersStore = create<ICustomerStore>()(
	devtools(
		immer((set) => ({
			customer: null,
			customers: [],
			// loadingStatus: "idle",
			// changeStatus: (newStatus) => set({ loadingStatus: newStatus }),
			changeCustomer: (newCustomer) =>
				set((state) => {
					state.customer = newCustomer;
				}),
			changeCustomers: (newCustomers) =>
				set((state) => {
					state.customers = newCustomers;
				}),
		})),
	),
);

export default useCustomersStore;
