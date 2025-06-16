const InviteYourCrushRoutes = ['InviteInstructions', 'CrushList'] as const;

type InviteYourCrushRoute = typeof InviteYourCrushRoutes[number];
type InviteYourCrushStackParamList = {
  InviteInstructions: undefined;
  CrushList: undefined;
};

export { InviteYourCrushRoutes };
export type { InviteYourCrushRoute, InviteYourCrushStackParamList };
