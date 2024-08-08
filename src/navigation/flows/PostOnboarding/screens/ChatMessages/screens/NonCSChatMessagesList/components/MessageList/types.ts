import { BlockUserMeta } from '@api/v1/users/block/types';
import { ReportFnProps } from '@navigation/flows/Common/BottomSheet/ReportProfileSheets';
import type { ChatRoom, DateStampMessage, Message } from '@types';

export interface Props {
  chatRoomId: ChatRoom['chatRoomId'];
  lastMessage?: Exclude<Message, DateStampMessage> | null;
  otherUserName?: string;
  selfId: number;
  avatarUrl: string;
  lastReadTime: number;
  isReadReceiptEnabled: boolean;
  scrollToIndexOrOffset: ({
    index,
    offset,
  }: {
    index?: number;
    offset?: number;
  }) => void;
  onReportProfile?: (data: ReportFnProps, meta?: BlockUserMeta) => void;
}
