export type Props = {
  isContactsEnabled: boolean;
  isContactPrompted: boolean;
  onChangeName: (name: string) => void;
  onChangeMessage: (message: string) => void;
  onChangeNumber: (number: string) => void;
  onPressAdd: () => void;
  onRemoveContact: () => void;
  selectedContact?: {
    name: string;
    phoneNumber: string;
  };
};
