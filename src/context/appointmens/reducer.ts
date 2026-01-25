import { AppointmentAction, ActionsTypes } from "./actions";
import {
	IAppointment,
	ActiveAppointment,
} from "../../shared/interfaces/appointment.interface";

import { LooseValue } from "react-calendar/dist/cjs/shared/types";

import { loadingStatusOptions } from "../../hooks/http.hook";

export interface IAppointmentlState {
	allAppointmens: IAppointment[] | [];
	activeAppointmens: ActiveAppointment[] | [];
	loadingStatus: loadingStatusOptions;
	calendarDate: LooseValue;
}

export default function reducer(
	state: IAppointmentlState,
	action: AppointmentAction
): IAppointmentlState {
	switch (action.type) {
		case ActionsTypes.SET_All_APPOINTMENTS:
			return {
				...state,
				allAppointmens: action.payload,
				loadingStatus: "idle",
			};
		case ActionsTypes.SET_ACTIVE_APPOINTMENTS:
			return {
				...state,
				activeAppointmens: action.payload,
				loadingStatus: "idle",
			};
		case ActionsTypes.FETCHING_APPOINTMENTS:
			return { ...state, loadingStatus: "loading" };
		case ActionsTypes.ERROR_FETCHING_APPOINTMENTS:
			return { ...state, loadingStatus: "error" };
		case ActionsTypes.SET_CALENDAR_DATE:
			return {
				...state,
				calendarDate: action.payload,
			};
		default:
			return state;
	}
}
