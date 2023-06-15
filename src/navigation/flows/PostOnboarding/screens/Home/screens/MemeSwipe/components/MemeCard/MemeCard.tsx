import { Pressable, View } from 'react-native';

import CardFrame from '../CardFrame';
import CardContent from '../CardContent';
import CardContentOverlay from '../CardContentOverlay';
import { BookmarkIcon, ShareIcon } from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';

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
  onSharePress,
}: Props) => {
  const isVideo = data.type === 'video';

  return (
    <CardFrame>
      <CardContentOverlay
        swipeCutoffX={swipeCutoffX}
        swipeCutoffY={swipeCutoffY}
      >
        {/* TODO: Replace hardcoded blurhash value with actual value. */}
        <CardContent
          blurhash={data.blurhash}
          contentUrl={data.contentUrl}
          isVideo={isVideo}
          shouldPlayVideo={isFirst}
        />
        <View style={styles.actionBar}>
          {/* TODO: Add bookmark functionality. */}
          <Pressable>
            <BookmarkIcon
              color={colors.white}
              fillColor={colors.transparent}
              size={dimensions[5]}
            />
          </Pressable>
          <Pressable onPress={onSharePress}>
            <ShareIcon
              color={colors.white}
              fillColor={colors.transparent}
              size={dimensions[5]}
            />
          </Pressable>
        </View>
      </CardContentOverlay>
    </CardFrame>
  );
};

export default MemeCard;
