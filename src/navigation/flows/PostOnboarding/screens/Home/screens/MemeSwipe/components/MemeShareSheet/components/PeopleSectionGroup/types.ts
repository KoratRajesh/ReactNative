import type {
  Community,
  ContactListQueryPageItem,
  RecentlySharedUser,
} from '@hooks';

import type { ChatRoom } from '@types';

export interface Props {
  data: {
    id: number;
    type: 'video' | 'image';
    shareUrl: string;
    screen: string;
    flow: 'post' | 'ugc';
    shareThumbnailUrl?: string;
  };
  onContactsOpen: () => void;
  onSubmit: () => void;
  onSearchOpen: () => void;
  onHasSelectedContactsChange: (hasSelected: boolean) => void;
}

export type ReducerState = {
  recents: Map<number, RecentlySharedUser>;
  contacts: Map<ContactListQueryPageItem['id'], ContactListQueryPageItem>;
  chatRooms: Map<ChatRoom['chatRoomId'], ChatRoom>;
  communities: Map<Community['chatroomId'], Community>;
};

export type ReducerPayload =
  | {
      type: 'recents';
      item: RecentlySharedUser;
    }
  | {
      type: 'contacts';
      item: ContactListQueryPageItem;
    }
  | {
      type: 'chatRooms';
      item: ChatRoom;
    }
  | {
      type: 'communities';
      item: Community;
    };
