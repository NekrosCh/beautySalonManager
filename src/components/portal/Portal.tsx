import { useState, useLayoutEffect, ReactNode } from "react";
import { createPortal } from "react-dom";

interface IPortalProps {
	children: ReactNode;
	wrapperId?: string;
}

function createWrapperAndAppendToBody(wrapperId: string) {
	const wrapperElement = document.createElement("div");
	wrapperElement.setAttribute("id", wrapperId);
	// wrapperElement.setAttribute("class", "modal");
	document.body.append(wrapperElement);

	return wrapperElement;
}

function Portal({ children, wrapperId = "portal-wrapper" }: IPortalProps) {
	const [wrapperElement, setWrapperElement] = useState<HTMLElement | null>(
		null
	);

	useLayoutEffect(() => {
		let element = document.getElementById(wrapperId);
		let created = false;

		if (!element) {
			created = true;
			element = createWrapperAndAppendToBody(wrapperId);
		}
		setWrapperElement(element);

		return () => {
			if (created === true) {
				element?.remove();
			}
		};
	}, [wrapperId]);

	if (wrapperElement === null) return null;

	return createPortal(children, wrapperElement);
}

export default Portal;
