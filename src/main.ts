/// <reference types="vite/client" />

import {
	draggable,
	dropTargetForElements,
	monitorForElements,
} from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import type { ElementDragPayload } from "@atlaskit/pragmatic-drag-and-drop/element/adapter";

import "./style.css";

const getRequiredElement = (selector: string): HTMLElement => {
	const element = document.querySelector(selector);
	if (!(element instanceof HTMLElement)) throw new Error(`Missing element: ${selector}`);

	return element;
};

const sourceEl = getRequiredElement("#source");
const targetEl = getRequiredElement("#target");
const logEl = getRequiredElement("#log");
const resetEl = getRequiredElement("#reset");

let cleanupSource = () => {};
let startedAt = 0;
let dragIsActive = false;
let loggedPointerMove = false;
let loggedPointerDown = false;

const log = (message: string) => {
	const prefix = startedAt > 0 ? `+${String(Math.round(performance.now() - startedAt))}ms ` : "";
	logEl.textContent = `${logEl.textContent}${prefix}${message}\n`;
};

const isReproDrag = (source: ElementDragPayload) => source.data.kind === "repro";

const finishDrag = () => {
	dragIsActive = false;
};

const mountCard = () => {
	cleanupSource();
	sourceEl.innerHTML = '<div id="card">Drag me</div>';
	const cardEl = getRequiredElement("#card");

	cleanupSource = draggable({
		element: cardEl,
		getInitialData: () => ({ kind: "repro" }),
		onDragStart: () => {
			startedAt = performance.now();
			dragIsActive = true;
			loggedPointerMove = false;
			loggedPointerDown = false;
			log("drag start; removing source from DOM");
			cardEl.remove();
		},
		onDrop: ({ location }) => {
			log(`source onDrop; targets=${String(location.current.dropTargets.length)}`);
		},
	});
};

const cleanupTarget = dropTargetForElements({
	element: targetEl,
	canDrop: ({ source }) => isReproDrag(source),
	onDrop: ({ location }) => {
		log(`target onDrop; targets=${String(location.current.dropTargets.length)}`);
	},
});

const cleanupMonitor = monitorForElements({
	canMonitor: ({ source }) => isReproDrag(source),
	onDrop: ({ location }) => {
		log(`monitor onDrop; targets=${String(location.current.dropTargets.length)}`);
		finishDrag();
	},
});

const eventController = new AbortController();
const eventOptions = { capture: true, signal: eventController.signal };

document.addEventListener(
	"drop",
	() => {
		if (dragIsActive) log("native document drop");
	},
	eventOptions,
);

document.addEventListener(
	"dragend",
	() => {
		if (dragIsActive) log("native document dragend");
	},
	eventOptions,
);

window.addEventListener(
	"keydown",
	(event) => {
		if (dragIsActive) log(`window keydown ${event.key}`);
	},
	eventOptions,
);

window.addEventListener(
	"pointermove",
	() => {
		if (!dragIsActive || loggedPointerMove) return;
		loggedPointerMove = true;
		log("window pointermove");
	},
	eventOptions,
);

window.addEventListener(
	"pointerdown",
	() => {
		if (!dragIsActive || loggedPointerDown) return;
		loggedPointerDown = true;
		log("window pointerdown");
	},
	eventOptions,
);

resetEl.addEventListener("click", () => {
	startedAt = 0;
	dragIsActive = false;
	logEl.textContent = "";
	mountCard();
});

if (import.meta.hot)
	import.meta.hot.dispose(() => {
		cleanupSource();
		cleanupTarget();
		cleanupMonitor();
		eventController.abort();
	});

mountCard();
