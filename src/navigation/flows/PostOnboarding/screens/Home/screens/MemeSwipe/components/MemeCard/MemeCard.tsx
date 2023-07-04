import { Pressable, View } from 'react-native';

import CardFrame from '../CardFrame';
import CardContent from '../CardContent';
import CardContentOverlay from '../CardContentOverlay';
import { BookmarkIcon, ShareIcon } from '@components';
import { styles } from './styles';

import type { Props } from './types';
import MuteIcon from '@components/oasis/Icon/MuteIcon';
import UnMuteIcon from '@components/oasis/Icon/UnMuteIcon';
import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, dimensions } from '@foundation';
import { useBookmarkMemeMutation, useDeleteBookmarkMutation } from '@hooks';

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
  hideButtons,
}: Props) => {
  const [isMuted, setIsMuted] = useState(false);
  const isVideo = data.type === 'video';
  const showButtons = !hideButtons;
  const onPressMute = () => {
    setIsMuted(!isMuted);
  };
  const [bookmarkId, setBookmarkId] = useState(-1);
  const saveBookmarkMutation = useBookmarkMemeMutation({});
  const deleteBookmarkMutation = useDeleteBookmarkMutation({});
  console.log(bookmarkId);
  const onBookmarkPress = async () => {
    if (bookmarkId < 0) {
      const postId = data.id;
      const { bookmarkId } = await saveBookmarkMutation.mutateAsync({ postId });
      setBookmarkId(bookmarkId);
    } else {
      await deleteBookmarkMutation.mutateAsync({ bookmarkId });
      setBookmarkId(-1);
    }
  };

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
          onPressShare={onSharePress}
        />

        {!!showButtons && (
          <View style={styles.actionBar}>
            <View style={styles.actionButtons}>
              <Pressable onPress={onSharePress}>
                <ShareIcon color={colors.white} size={dimensions[5]} />
              </Pressable>
              {/* TODO: Add bookmark functionality. */}
              <Pressable onPress={onBookmarkPress}>
                <BookmarkIcon
                  color={colors.white}
                  size={dimensions[5]}
                  fillColor={
                    bookmarkId < 0 ? colors.transparent : colors.steelBlue
                  }
                />
              </Pressable>
            </View>
            {isVideo ? (
              <Pressable
                style={{ backgroundColor: colors.transparent, padding: 8 }}
                onPress={onPressMute}
              >
                {isMuted ? (
                  <UnMuteIcon color={colors.white} size={dimensions[5]} />
                ) : (
                  <MuteIcon color={colors.white} size={dimensions[5]} />
                )}
              </Pressable>
            ) : null}
          </View>
        )}
        <LinearGradient
          end={{ x: 0, y: 1 }}
          start={{ x: 0, y: 0.75 }}
          style={styles.gradient}
          colors={[
            'rgba(0, 0, 0, 0)',
            'rgba(0, 0, 0, 0.288)',
            'rgba(0, 0, 0, 0.6264)',
          ]}
        />
      </CardContentOverlay>
    </CardFrame>
  );
};

export default MemeCard;
