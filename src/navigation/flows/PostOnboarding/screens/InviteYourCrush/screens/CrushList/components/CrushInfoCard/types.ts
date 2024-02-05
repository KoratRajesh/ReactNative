export interface Props {
  data: {
    name: string;
    state:
      | 'INVITE_SENT'
      | 'CRUSH_ON_APP'
      | 'NOT_COMPATIBLE'
      | 'COMPATIBILITY_SURGE'
      | 'LEFT_THE_APP'
      | 'NOT_ACTIVE'
      | 'USER_SCHMOOZED'
      | 'USER_SNOOZED'
      | 'MATCH_CREATED'
      | 'OTHER_USER_SNOOZED';
  };
  onPress: () => void;
}
