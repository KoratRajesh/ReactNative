import type { ContactListQueryPageItem, RecentlySharedUser } from '@hooks';

import type { ChatRoom, MemeSwipeableItem } from '@types';

export interface Props {
  data: MemeSwipeableItem;
  onContactsOpen: () => void;
  onSubmit: () => void;
}

export type ReducerState = {
  recents: Map<number, RecentlySharedUser>;
  contacts: Map<ContactListQueryPageItem['id'], ContactListQueryPageItem>;
  chatRooms: Map<ChatRoom['chatRoomId'], ChatRoom>;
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
    };
