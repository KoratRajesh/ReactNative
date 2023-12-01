const DeleteFlowRoutes = ['DeleteReasons', 'FoundSomeone', 'FreshStart'];

type DeleteFlowRoute = typeof DeleteFlowRoutes[number];
type DeleteFlowStackParamList = {
  DeleteReasons: undefined;
  FoundSomeone: undefined;
  FreshStart: undefined;
};

export { DeleteFlowRoute };
export type { DeleteFlowRoutes, DeleteFlowStackParamList };
