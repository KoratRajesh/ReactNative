import { ChatRoom } from '@types';
import { ContactListQueryPageItem } from '@hooks';

export interface Props {
  data: {
    shareImage: string;
    leaderboardId: number;
  };
  onSubmit: () => void;
  onBack: () => void;
  selectedChatrooms: SelectedChatroomsState;
  setSelectedChatrooms: React.Dispatch<
    React.SetStateAction<SelectedChatroomsState>
  >;
}

type SelectedChatroomsState = {
  data: Map<ContactListQueryPageItem['id'], ChatRoom>;
};
