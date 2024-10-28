import type { Community } from '@hooks';

export interface Props {
  communities: Community[];
  selectedRooms: Map<Community['chatroomId'], Community>;
  onSelect: (room: Community) => void;
}
