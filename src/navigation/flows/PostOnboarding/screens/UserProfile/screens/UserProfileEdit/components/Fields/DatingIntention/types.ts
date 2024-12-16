export interface DatingIntentionFieldRef {
  openSelectionSheet: (flow: DatingIntentionFlowType) => void;
}

export enum DatingIntentionFlowType {
  notification,
  update,
  normal,
}
