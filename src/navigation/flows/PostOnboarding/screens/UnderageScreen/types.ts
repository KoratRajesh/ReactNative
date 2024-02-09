export interface ModalData {
  showModal: boolean;
  title: string;
  body1: string;
  body2: string;
  otherMeta: OtherMeta;
}

export interface OtherMeta {
  mediaUrl: string;
}

export type UnderageScreenStackParamList = {
  Incognito: undefined;
  UnderageInit: {
    modalData: ModalData;
  };
};
