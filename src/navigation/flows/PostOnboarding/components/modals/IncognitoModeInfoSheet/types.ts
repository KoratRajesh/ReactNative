export type Props = {
  onPress: () => void;
  openFrom: 'settings' | 'profile';
  incognitoStatus?: boolean;
  showOffWarning?: boolean;
};
