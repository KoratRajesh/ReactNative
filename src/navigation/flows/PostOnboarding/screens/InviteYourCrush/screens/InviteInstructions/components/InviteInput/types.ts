export type Props = {
  isContactsEnabled: boolean;
  isContactPrompted: boolean;
  onChangeName: (name: string) => void;
  onChangeNumber: (number: string) => void;
  onPressAdd: () => void;
  onRemoveContact: () => void;
};
