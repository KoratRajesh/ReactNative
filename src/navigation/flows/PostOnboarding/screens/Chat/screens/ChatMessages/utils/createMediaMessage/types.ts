import type { Media, MediaMessage, ReplyMediaMessage } from '@types';

interface BaseArgs {
  content:
    | Array<Pick<Media<'gif'>, 'mediaId' | 'type' | 'url'>>
    | Array<Pick<Media<'image'>, 'type' | 'url'>>;
}

type MediaMessageArgs = BaseArgs & Pick<MediaMessage, 'senderId' | 'type'>;
type ReplyMediaMessageArgs = BaseArgs &
  Pick<ReplyMediaMessage, 'reply' | 'senderId' | 'type'>;

type Args = MediaMessageArgs | ReplyMediaMessageArgs;

export { Args, MediaMessageArgs, ReplyMediaMessageArgs };
