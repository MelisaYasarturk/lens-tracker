const noOpWidget = {
  updateSnapshot: (_payload: unknown) => undefined,
  updateTimeline: (_entries: unknown[]) => undefined,
  reload: () => undefined,
};

export const LensRoutineSmall = noOpWidget;
export const LensRoutineHorizontal = noOpWidget;
export default LensRoutineHorizontal;
