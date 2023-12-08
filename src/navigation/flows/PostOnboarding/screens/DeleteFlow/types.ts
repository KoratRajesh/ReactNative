const DeleteFlowRoutes = [
  'DeleteReasons',
  'FoundSomeone',
  'FreshStart',
  'NeedABreak',
  'MatchesNotResponding',
  'NoGoodMatches',
  'NoGoodMemes',
  'Bugs',
  'Others',
];

type DeleteFlowRoute = typeof DeleteFlowRoutes[number];
type DeleteFlowStackParamList = {
  DeleteReasons: undefined;
  FoundSomeone: undefined;
  FreshStart: undefined;
  NeedABreak: undefined;
  MatchesNotResponding: undefined;
  NoGoodMatches: undefined;
  NoGoodMemes: undefined;
  Bugs: undefined;
  Others: undefined;
};

export { DeleteFlowRoute };
export type { DeleteFlowRoutes, DeleteFlowStackParamList };
