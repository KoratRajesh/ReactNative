// import { Community, ContactListQueryPageItem } from '@hooks';
import { ChatRoom } from '@types';
export interface Props {
  data: {
    shareImage: string;
    leaderboardId: number;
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
