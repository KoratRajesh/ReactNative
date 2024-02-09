export type Props = {
  onClose: () => void;
  modalData: {
    showModal: boolean;
    title: string;
    body1: string;
    body2: string;
    otherMeta: {
      mediaUrl: string;
    };
  };
};
