import CardFrame from '../CardFrame';
import CardContent from '../CardContent';
import CardContentOverlay from '../CardContentOverlay';

import type { Props } from './types';
// import { shareToTwitter } from '../../../../../MemeShare';
/**
 * This card is meant to be used in the sub-tree of `Swipeable` component (available in
 * the parent directory). Because the `CardContentOverlay` component is used in this
 * component which uses `CardOffsetProvider` provided by the `Swipeable` component.
 */
const MemeCard = ({
  data,
  isFirst,
  swipeCutoffX,
  swipeCutoffY,
  onPressShare,
}: Props) => {
  // const isUserShareableMeme = 'shareWith' in data && !!data.shareWith;
  const isVideo = data.type === 'video';

  return (
    <CardFrame>
      <CardContentOverlay
        swipeCutoffX={swipeCutoffX}
        swipeCutoffY={swipeCutoffY}
      >
        {/* TODO: Replace hardcoded blurhash value with actual value. */}
        <CardContent
          blurhash="9JCZRy01"
          contentUrl={data.contentUrl}
          isVideo={isVideo}
          shouldPlayVideo={isFirst}
          onPressShare={onPressShare}
        />
      </CardContentOverlay>
    </CardFrame>
  );
};

export default MemeCard;
