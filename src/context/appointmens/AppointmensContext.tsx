import React, { createContext, useReducer, useState } from "react";
import reducer, { IAppointmentlState } from "./reducer";
import { ActionsTypes } from "./actions";
import useAppointmentService from "../../services/AppointmentService";
import { Value } from "react-calendar/dist/cjs/shared/types";
import { loadingStatusOptions } from "../../hooks/http.hook";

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
		type: string | undefined,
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
		type: string | undefined,
	) => {},
});

const AppointmentContextProvider = ({ children }: ProviderProps) => {
	const [state, dispatch] = useReducer(reducer, initialState);
	const [loadingStatus, setLoadingStatus] =
		useState<loadingStatusOptions>("idle");
	const {
		getAllAppointments,
		getAllActiveAppointmens,
		getPersonalAppointments,
	} = useAppointmentService();

	const value: AppointmentContextValue = {
		allAppointmens: state.allAppointmens,
		activeAppointmens: state.activeAppointmens,
		calendarDate: state.calendarDate,
		loadingStatus: loadingStatus,
		getAppointments: () => {
			setLoadingStatus("loading");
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
					setLoadingStatus("idle");
					dispatch({
						type: ActionsTypes.SET_All_APPOINTMENTS,
						payload: filteredData,
					});
				})
				.catch(() => {
					setLoadingStatus("error");
					dispatch({ type: ActionsTypes.ERROR_FETCHING_APPOINTMENTS });
				});
		},
		getActiveAppointmens: () => {
			setLoadingStatus("loading");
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
					setLoadingStatus("idle");
					dispatch({
						type: ActionsTypes.SET_ACTIVE_APPOINTMENTS,
						payload: filteredData,
					});
				})
				.catch(() => {
					setLoadingStatus("error");
					dispatch({ type: ActionsTypes.ERROR_FETCHING_APPOINTMENTS });
				});
		},
		getPersonalAppointments: (id, type) => {
			setLoadingStatus("loading");
			getPersonalAppointments(id, type)
				.then((data) => {
					setLoadingStatus("idle");
					dispatch({
						type: ActionsTypes.SET_All_APPOINTMENTS,
						payload: data,
					});
				})
				.catch(() => {
					setLoadingStatus("error");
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
