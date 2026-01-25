import React, { createContext, useReducer } from "react";
import reducer, { IAppointmentlState } from "./reducer";
import { ActionsTypes } from "./actions";
import useAppointmentService from "../../services/AppointmentService";
import { Value } from "react-calendar/dist/cjs/shared/types";

const initialState: IAppointmentlState = {
	allAppointmens: [],
	activeAppointmens: [],
	loadingStatus: "idle",
	calendarDate: [null, null],
};

interface ProviderProps {
	children: React.ReactNode;
}

interface AppointmentContextValue extends IAppointmentlState {
	getAppointments: () => void;
	getActiveAppointmens: () => void;
	setDateAndFilter: (newDate: Value) => void;
	getPersonalAppointments: (
		id: string | undefined,
		type: string | undefined
	) => void;
}

export const AppointmentContext = createContext<AppointmentContextValue>({
	allAppointmens: initialState.allAppointmens,
	activeAppointmens: initialState.activeAppointmens,
	loadingStatus: initialState.loadingStatus,
	calendarDate: initialState.calendarDate,
	getAppointments: () => {},
	getActiveAppointmens: () => {},
	setDateAndFilter: (newDate: Value): void => {},
	getPersonalAppointments: (
		id: string | undefined,
		type: string | undefined
	) => {},
});

const AppointmentContextProvider = ({ children }: ProviderProps) => {
	const [state, dispatch] = useReducer(reducer, initialState);
	const { loadingStatus, getAllAppointments, getAllActiveAppointmens } =
		useAppointmentService();

	const value: AppointmentContextValue = {
		allAppointmens: state.allAppointmens,
		activeAppointmens: state.activeAppointmens,
		calendarDate: state.calendarDate,
		loadingStatus: loadingStatus,
		getAppointments: () => {
			getAllAppointments()
				.then((data) => {
					const filteredData = data.filter((item) => {
						if (
							Array.isArray(state.calendarDate) &&
							state.calendarDate[0] &&
							state.calendarDate[1]
						) {
							if (
								new Date(item.date).getTime() >=
									new Date(state.calendarDate[0]).getTime() &&
								new Date(item.date).getTime() <=
									new Date(state.calendarDate[1]).getTime()
							) {
								return item;
							} else {
								return false;
							}
						} else {
							return item;
						}
					});
					dispatch({
						type: ActionsTypes.SET_All_APPOINTMENTS,
						payload: filteredData,
					});
				})
				.catch(() => {
					dispatch({ type: ActionsTypes.ERROR_FETCHING_APPOINTMENTS });
				});
		},
		getActiveAppointmens: () => {
			getAllActiveAppointmens()
				.then((data) => {
					const filteredData = data.filter((item) => {
						if (
							Array.isArray(state.calendarDate) &&
							state.calendarDate[0] &&
							state.calendarDate[1]
						) {
							if (
								new Date(item.date).getTime() >=
									new Date(state.calendarDate[0]).getTime() &&
								new Date(item.date).getTime() <=
									new Date(state.calendarDate[1]).getTime()
							) {
								return item;
							} else {
								return false;
							}
						} else {
							return item;
						}
					});
					dispatch({
						type: ActionsTypes.SET_ACTIVE_APPOINTMENTS,
						payload: filteredData,
					});
				})
				.catch(() => {
					dispatch({ type: ActionsTypes.ERROR_FETCHING_APPOINTMENTS });
				});
		},
		getPersonalAppointments: (id, type) => {
			getAllAppointments()
				.then((data) => {
					const filterData = data.filter((item) => {
						if (type === "customers") {
							return item.phone.replace(/\D/g, "") === id;
						} else {
							return item.service.specialist.id.toString() === id;
						}
					});
					dispatch({
						type: ActionsTypes.SET_All_APPOINTMENTS,
						payload: filterData,
					});
				})
				.catch(() => {
					dispatch({ type: ActionsTypes.ERROR_FETCHING_APPOINTMENTS });
				});
		},
		setDateAndFilter: (newDate: Value) => {
			dispatch({
				type: ActionsTypes.SET_CALENDAR_DATE,
				payload: newDate,
			});
		},
	};

	return (
		<AppointmentContext.Provider value={value}>
			{children}
		</AppointmentContext.Provider>
	);
};

export default AppointmentContextProvider;
