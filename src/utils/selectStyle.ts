interface ISelectStyle {
	[key: string]: ISelectStyleProps;
}

interface IObjectStyle {
	[key: string]: string | IObjectStyle;
}

type ISelectStyleProps = (base: IObjectStyle, state: boolean) => IObjectStyle;

export const customSelectStyle: ISelectStyle = {
	container: (base, state) => ({
		...base,
		marginTop: "5px",
	}),
	control: (base, state) => ({
		...base,
		padding: "0",
		border: "1px solid rgba(0, 0, 0, 0.15)",
		minHeight: "24px",
		backgroundColor: "#eeecec",
		fontWeight: "600",
		fontSize: "12px",
		lineHeight: "16px",
		color: "rgba(0, 0, 0, 0.5)",
		borderRadius: "0",
	}),
	input: (base, state) => ({
		...base,
		padding: "0",
		margin: "0",
	}),
	placeholder: (base, state) => ({
		...base,
		paddingLeft: "10px",
	}),
	valueContainer: (base, state) => ({
		...base,
		padding: "0",
	}),
	indicatorsContainer: (base, state) => ({
		...base,
		padding: "0",
	}),
	dropdownIndicator: (base, state) => ({
		...base,
		padding: "0",
	}),
	clearIndicator: (base, state) => ({
		...base,
		padding: "0",
	}),
	indicatorSeparator: (base, state) => ({
		...base,
		margin: "0",
	}),
	menu: (base, state) => ({
		...base,
		marginTop: "0",
		border: "1px solid rgba(0, 0, 0, 0.15)",
		borderRadius: "0",
	}),
	menuList: (base, state) => ({
		...base,
		padding: "0",
	}),

	option: (base, state) => ({
		...base,
		backgroundColor: "#fff",
		fontWeight: "600",
		fontSize: "12px",
		lineHeight: "16px",
		color: "rgba(0, 0, 0, 0.5)",
		padding: "0 0 0 10px",
		display: "flex",
		alignItems: "center",
		borderRadius: "0",
		height: "24px",
		"&:hover": {
			backgroundColor: "#eeecec",
		},
	}),

	multiValueLabel: (base, state) => ({
		...base,
		color: "rgba(0, 0, 0, 0.5)",
	}),

	singleValue: (base) => ({
		...base,
		color: "rgba(0, 0, 0, 0.5)",
		padding: "0 0 0 8px",
	}),
};
