import { ChatRoomUser, DateStampMessage, Message, OtherProfile } from '@types';

import { AIHelperCallbackEnum } from '../../../SelectedChatMessage/components/ReportMenuOption/types';
import { BottomModalRef } from '@components';
import { RefObject } from 'react';
import { View } from 'react-native';

type AskAiBottomSheetProps = {
  userName?: string;
  notRepliedToPreviousMesssage?: boolean;
  onActionSelected?: (type: ActionType) => void;
  disableOverlayPress?: boolean;
  avatarUrl?: string;
  lastTextMessage?: Exclude<DBMessage, DateStampMessage>;
  onDismiss: () => void;
  otherUserData?: OtherProfile;
  chatRoomId?: string;
};

export enum ActionType {
  START_CONVERSATION = 'CONVERSATION_STARTER',
  PERSONALIZE_TEXT = 'PERSONALISED_MESSAGE',
  EXPLAIN_MESSAGE = 'EXPLAIN_MESSAGE',
  REPLY_TO_MESSAGE = 'REPLY_MESSAGE',
  TEXT_MESSAGE = 'TEXT_MESSAGE',
  IMAGE_MESSAGE = 'IMAGE_MESSAGE',
  CONVERSATION_STARTER_V2 = 'CONVERSATION_STARTER_V2',
  TEXT = 'TEXT',
  TEXT_REPLY = 'TEXT_REPLY',
  PROFILE_SUMMARY = 'PROFILE_SUMMARY',
  FREE_TEXT_REPLY = 'FREE_TEXT_REPLY',
  FREE_TEXT = 'FREE_TEXT',
  DATE_IDEAS = 'DATE_IDEAS',
}

export type NewGenieViewProps = {
  chatRoomId: string;
  lastMessage?: Exclude<Message, DateStampMessage> | null;
  selfId: number;
  selectedTab?: number;
  otherUserData?: ChatRoomUser;
  avatarUrl?: string;
  selectedMessage?: Exclude<DBMessage, DateStampMessage>;
  onCopyMessage?: (
    text: string,
    suggestionId?: string,
    requestId?: string,
    responseGroupId?: string,
    groupClass?: string
  ) => void;
  messageId?: string;
  actionType?: AIHelperCallbackEnum;
  clearAiHelperCallback?: () => void;
  onClose?: () => void;
  navHeaderHeight?: number;
  source?:
    | 'dating_coach_button'
    | 'dating_coach_lottie'
    | 'dating_coach_button_chats_screen'
    | 'long_press_message'
    | 'u2_profile';
  logGeneiDebuggingEvent: () => void; //for debugging only we have to remove it later
  blurTarget?: RefObject<View | null>;
};

export type AiListHeaderProps = {
  otherUserData?: ChatRoomUser;
  avatarUrl?: string;
};
export type FooterViewProps = {
  openAskAiBottomSheet: () => void;
  closeAskAiBottomSheet: () => void;
  onPressImageUpload: () => void;
  onSendImage: (localImagePath: string) => void;
  disabled: boolean;
  chatRoomId?: string;
};
export type AskAiLanguageBottomSheetProps = {
  ref: BottomModalRef;
  onLanguageListChage?: (languages: string[]) => void;
  selectedLanguages?: string[];
  onLangugageSave?: () => void;
  isSettingLanguage?: boolean;
};
export type { AskAiBottomSheetProps };
