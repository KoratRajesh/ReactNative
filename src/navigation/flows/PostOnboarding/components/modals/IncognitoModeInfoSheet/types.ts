export type Props = {
  onPress: () => void;
  source:
    | 'Preferences - Toggle'
    | 'Preferences - Info'
    | 'Schmoozed You'
    | 'Purchase Success';
  incognitoStatus?: boolean;
  showOffWarning?: boolean;
  incognito_bought?: boolean;
};
