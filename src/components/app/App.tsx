import { createBrowserRouter, RouterProvider, Outlet } from "react-router-dom";

import Header from "../header/Header";
import SchedulePage from "../../pages/schedule/SchedulePage";
import AppointmentContextProvider from "../../context/appointmens/AppointmensContext";
import HistoryPage from "../../pages/history/HistoryPage";
import PageNotFound from "../../pages/404/404";

import "./app.scss";
import ManagerSignIn from "../managerSignIn/ManagerSignIn";
import { useState } from "react";
import CustomersPersonalPage from "../../pages/customersPersonalPage/customersPersonalPage";
import CustomersPage from "../../pages/customersPage/CustomersPage";
// import SpecialistsPage from "../../pages/specialistsPage/SpecialistsPage";
import MaterialsPage from "../../pages/materialsPage/MaterialsPage";

// const initialState: IInitialState = {
// 	allAppointmens: [],
// 	activeAppointmens: [],
// };

const router = createBrowserRouter([
	{
		path: "/",
		element: <Root />,
		errorElement: <PageNotFound />,
		children: [
			{
				path: "/",
				element: <SchedulePage />,
			},
			{
				path: "/schedule",
				element: <SchedulePage />,
			},
			{
				path: "/history",
				element: <HistoryPage />,
			},
			{
				path: "/:personal/:userId",
				element: <CustomersPersonalPage />,
			},
			{
				path: "/:personal",
				element: <CustomersPage />,
			},
			// {
			// 	path: "/specialists",
			// 	element: <SpecialistsPage />,
			// },
			{
				path: "/materials",
				element: <MaterialsPage />,
			},
		],
	},
]);

function App() {
	return <RouterProvider router={router} />;
}

function Root() {
	const adminIn = sessionStorage.getItem("adminSignIn");
	const [adminSignIn, setAdminSignIn] = useState<boolean | string | null>(
		adminIn,
	);
	return (
		<main className="board">
			{adminSignIn ? (
				<>
					<Header />
					<AppointmentContextProvider>
						<Outlet />
					</AppointmentContextProvider>
				</>
			) : (
				<ManagerSignIn signInTrue={() => setAdminSignIn(true)} />
			)}
		</main>
	);
}

export default App;
