export interface DatingIntentionFieldRef {
  openSelectionSheet: (flow: DatingGoalsFlowType) => void;
}

export enum DatingGoalsFlowType {
  notification = 'Notification',
  update = 'Update',
  widget = 'Widget',
  normal = 'Normal',
}
