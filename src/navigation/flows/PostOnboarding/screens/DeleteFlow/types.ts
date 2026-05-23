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
  'Feedback',
  'FreshStartLoader',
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
  Feedback: {
    type: 'MATCHES' | 'MEMES' | 'BUGS' | 'OTHERS' | 'NO_GOOD_MATCHES';
    reason: string;
  };
  FreshStartLoader: undefined;
};

export { DeleteFlowRoute };
export type { DeleteFlowRoutes, DeleteFlowStackParamList };
