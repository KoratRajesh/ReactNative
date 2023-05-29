import { Pressable, View } from 'react-native';

import CardFrame from '../CardFrame';
import CardContent from '../CardContent';
import CardContentOverlay from '../CardContentOverlay';
import { BookmarkIcon, ShareIcon } from '@components';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import MuteIcon from '@components/oasis/Icon/MuteIcon';
import UnMuteIcon from '@components/oasis/Icon/UnMuteIcon';
import { useState } from 'react';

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
  const [isMuted, setIsMuted] = useState(false);
  const isVideo = data.type === 'video';
  const onPressMute = () => setIsMuted(!isMuted);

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
          isMuted={isMuted}
          isVideo={isVideo}
          shouldPlayVideo={isFirst}
        />
        <View style={styles.actionBar}>
          <View style={styles.actionButtons}>
            <Pressable onPress={onPressShare}>
              <ShareIcon color={colors.white} size={dimensions[5]} />
            </Pressable>
            {/* TODO: Add bookmark functionality. */}
            <Pressable>
              <BookmarkIcon color={colors.white} size={dimensions[5]} />
            </Pressable>
          </View>
          {isVideo ? (
            <Pressable onPress={onPressMute}>
              {isMuted ? (
                <MuteIcon color={colors.white} size={dimensions[5]} />
              ) : (
                <UnMuteIcon color={colors.white} size={dimensions[5]} />
              )}
            </Pressable>
          ) : null}
        </View>
      </CardContentOverlay>
    </CardFrame>
  );
};

export default MemeCard;
