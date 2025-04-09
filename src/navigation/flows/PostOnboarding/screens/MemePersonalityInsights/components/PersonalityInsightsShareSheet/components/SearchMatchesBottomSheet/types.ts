import { ContactListQueryPageItem } from '@hooks';
import { ChatRoom } from '@types';

export interface Props {
  data: {
    id: number;
    type: 'image' | 'video';
    shareUrl: string;
    screen: string;
    flow: 'post' | 'ugc';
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
