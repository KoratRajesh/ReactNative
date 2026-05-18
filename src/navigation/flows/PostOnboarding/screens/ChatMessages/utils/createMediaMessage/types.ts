import type { Media, MediaMessage, ReplyMediaMessage } from '@types';

type BaseArgs = {
  content:
    | Array<Pick<Media<'gif'>, 'mediaId' | 'type' | 'url' | 'isViewOnce'>>
    | Array<Pick<Media<'image'>, 'type' | 'url' | 'caption' | 'isViewOnce'>>
    | Array<
        Pick<
          Media<'video'>,
          'caption' | 'mediaId' | 'type' | 'url' | 'isViewOnce'
        >
      >;
  width: number;
};

type MediaMessageArgs = BaseArgs &
  Pick<MediaMessage, 'senderId' | 'type' | 'senderMeta'>;
type ReplyMediaMessageArgs = BaseArgs &
  Pick<ReplyMediaMessage, 'reply' | 'senderId' | 'type' | 'senderMeta'>;

type Args = MediaMessageArgs | ReplyMediaMessageArgs;

export { Args, MediaMessageArgs, ReplyMediaMessageArgs };
