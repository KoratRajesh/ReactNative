const InviteYourCrushRoutes = ['InviteInstructions'] as const;

type InviteYourCrushRoute = typeof InviteYourCrushRoutes[number];
type InviteYourCrushStackParamList = {
  InviteInstructions: undefined;
};

export { InviteYourCrushRoutes };
export type { InviteYourCrushRoute, InviteYourCrushStackParamList };
