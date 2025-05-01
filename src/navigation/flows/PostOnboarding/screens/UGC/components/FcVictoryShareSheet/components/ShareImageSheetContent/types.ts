// import { Community, ContactListQueryPageItem } from '@hooks';
import { ChatRoom } from '@types';
export interface Props {
  data: {
    shareUrl: string;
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
