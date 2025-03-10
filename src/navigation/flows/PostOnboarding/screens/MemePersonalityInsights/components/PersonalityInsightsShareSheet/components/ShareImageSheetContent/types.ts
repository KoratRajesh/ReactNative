// import { Community, ContactListQueryPageItem } from '@hooks';
// import { ChatRoom } from '@types';
export interface Props {
  data: {
    id: number;
    type: 'video' | 'image';
    shareUrl: string;
    screen: string;
    flow: 'ugc' | 'post';
    shareThumbnailUrl: string;
  };
  onContactsOpen: () => void;
  onSubmit: () => void;
  onSearchOpen: () => void;
  // selectedChatrooms: SelectedChatroomsState;
  // setSelectedChatrooms: React.Dispatch<
  //   React.SetStateAction<SelectedChatroomsState>
  // >;
  // selectedCommunity: SelectedCommunitiesState;
  // setSelectedCommunity: React.Dispatch<
  //   React.SetStateAction<SelectedCommunitiesState>
  // >;
}

// type SelectedChatroomsState = {
//   data: Map<ContactListQueryPageItem['id'], ChatRoom>;
// };
// type SelectedCommunitiesState = {
//   data: Map<ContactListQueryPageItem['id'], Community>;
// };
