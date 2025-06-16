import { CamelCasedPropertiesDeep } from 'type-fest';

export type CsNotifMediaRaw = {
  type: 'image' | 'gif' | 'video';
  url: string;
  thumbnail_url: string;
  caption?: string;
};

export type CsNotifMedia = CamelCasedPropertiesDeep<CsNotifMediaRaw>;

export type CsNotifTextMessage = {
  type: 'text';
  content: string;
};

export type CsNotifClickableLinkMessageRaw = {
  type: 'clickable_link';
  link_text: string;
  link_url: string;
  success_url?: string;
  media?: CsNotifMediaRaw;
  content?: string;
};

export type CsNotifClickableLinkMessage = {
  type: 'clickableLink';
  linkText: string;
  linkUrl: string;
  successUrl?: string;
  media?: CsNotifMedia;
  content?: string;
};

export type CsNotifMediaMessageRaw = {
  type: 'media';
  content: CsNotifMediaRaw;
};

export type CsNotifMediaMessage = {
  type: 'media';
  content: CsNotifMedia;
};

export type CsNotifMessageRaw =
  | CsNotifTextMessage
  | CsNotifClickableLinkMessageRaw
  | CsNotifMediaMessageRaw;

export type CsNotifMessage =
  | CsNotifTextMessage
  | CsNotifClickableLinkMessage
  | CsNotifMediaMessage;
