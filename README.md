# Pragmatic DnD cancel/no-target repro

Reduced repro for delayed `monitorForElements` `onDrop` after canceling a drag
with Escape or dropping outside any Pragmatic DnD drop target.

## Run locally

```sh
npm install
npm run dev
```

## StackBlitz

Import this repository as a Vite project, then run the `dev` script.

The repro removes the draggable source element during `onDragStart`. Dropping on
the green target fires `onDrop` promptly. Pressing Escape or dropping on the gray
dead zone leaves the monitor `onDrop` delayed until a later pointer event.
