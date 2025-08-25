import { BottomModalRef } from "@components";
import { ChatRoomUser, DBMessage, DateStampMessage } from "@types";

type AskAiBottomSheetProps = {
    ref: BottomModalRef;
    userName?:string;
    notRepliedToPreviousMesssage?:boolean;
    onActionSelected?:(type:ActionType)=>void;
    disableOverlayPress?:boolean;
}

export enum ActionType {
    START_CONVERSATION = "START_CONVERSATION",
    PERSONALIZE_TEXT = "PERSONALIZE_TEXT",
    EXPLAIN_MESSAGE = "EXPLAIN_MESSAGE",
    REPLY_TO_MESSAGE = "REPLY_TO_MESSAGE"
}

export type NewGenieViewProps = {
    chatRoomId:string;
    lastMessage?:Exclude<DBMessage,DateStampMessage>;
    selfId:number;
    selectedTab?:number;
    otherUserData?:ChatRoomUser;
    avatarUrl?:string;
}

export type AiListHeaderProps = {
    otherUserData?:ChatRoomUser;
    avatarUrl?:string
}
export type FooterViewProps = {
    bottomSheetRef:BottomModalRef;
}
export type AskAiLanguageBottomSheetProps = {
    ref:BottomModalRef;
    onLanguageListChage?:(languages:string[])=>void;
    selectedLanguages?:string[];
    onLangugageSave?:()=>void;
}
export type { AskAiBottomSheetProps };