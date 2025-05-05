// import { Community, ContactListQueryPageItem } from '@hooks';
import { ChatRoom } from '@types';
export interface Props {
  data: {
    shareImageBase64: string;
  };
  onContactsOpen: () => void;
  onSubmit: () => void;
  onSearchOpen: () => void;
  selectedChatrooms: SelectedChatroomsState;
  setSelectedChatrooms: React.Dispatch<
    React.SetStateAction<SelectedChatroomsState>
  >;
}

type SelectedChatroomsState = {
  data: Map<string, ChatRoom>;
};
