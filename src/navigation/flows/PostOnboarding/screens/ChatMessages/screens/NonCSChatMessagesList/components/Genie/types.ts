import { BottomModalRef } from "@components";

type AskAiBottomSheetProps = {
    ref: BottomModalRef;
    userName?:string;
    notRepliedToPreviousMesssage?:boolean;
    onActionSelected?:(type:ActionType)=>void;
}

export enum ActionType {
    START_CONVERSATION = "START_CONVERSATION",
    PERSONALIZE_TEXT = "PERSONALIZE_TEXT",
    EXPLAIN_MESSAGE = "EXPLAIN_MESSAGE",
    REPLY_TO_MESSAGE = "REPLY_TO_MESSAGE"
}
export type { AskAiBottomSheetProps };