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
    | 'tags'
  >;
  isFirst: boolean;
  swipeCutoffX: number;
  swipeCutoffY: number;
  onSharePress: () => void;
  hideButtons?: boolean;
  onLongPress?: () => void;
  onPress?: () => void;
  isMutedGlobal: boolean;
  onChangeMute?: (isMuted: boolean) => void;
}
