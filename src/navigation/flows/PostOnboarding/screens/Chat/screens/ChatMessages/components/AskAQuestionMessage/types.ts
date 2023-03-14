import { AskAQuestion, ChatRoomUser } from '@types';

export interface Props {
  data: AskAQuestion;
  otherUserData?: ChatRoomUser;
  selfUserData?: ChatRoomUser;
}
