import { MediaRaw } from './Media';

interface TextMessageContentRaw {
  text: string;
  media: [];
}

interface MediaMessageContentRaw {
  text: null;
  media: MediaRaw[];
}

export type ChatMessageContentRaw =
  | TextMessageContentRaw
  | MediaMessageContentRaw;
