import type { MemeSwipeableItem } from '@types';

export interface Props {
  data: Pick<
    MemeSwipeableItem,
    | 'blurhash'
    | 'contentUrl'
    | 'shareWith'
    | 'type'
    | 'id'
    | 'isBookmarked'
    | 'platformUrl'
    | 'handleName'
    | 'bucket'
    | 'shareUrl'
    | 'hasAudio'
    | 'autoplayVideo'
    | 'thumbnailUrl'
    | 'creatorDetails'
    | 'platformMemeCardUrl'
  >;
  isFirst: boolean;
  swipeCutoffX: number;
  swipeCutoffY: number;
  onSharePress: (
    showShareTextValue: boolean,
    showBlackBgShare: boolean
  ) => void;
  hideButtons?: boolean;
  isSwiping?: boolean;
  onLongPress?: () => void;
  setTotalPlayBackTime: (time: number) => void;
  onTapHandleName: () => void;
  onLolPress: () => void;
  onMehPress: () => void;
  onRelatePress: () => void;
}
