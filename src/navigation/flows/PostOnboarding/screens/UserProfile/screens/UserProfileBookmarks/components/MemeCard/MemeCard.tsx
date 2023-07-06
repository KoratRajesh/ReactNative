import { Pressable, View } from 'react-native';

import CardContent from '../CardContent';
import {
  BookmarkIcon,
  CardFrame,
  MuteIcon,
  ShareIcon,
  UnMuteIcon,
} from '@components';

import { styles } from './styles';
import type { Props } from './types';
import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, dimensions } from '@foundation';
import { useBookmarkMemeMutation, useDeleteBookmarkMutation } from '@hooks';

const MemeCard = ({ data, onSharePress, removeBookmark }: Props) => {
  const [isMuted, setIsMuted] = useState(false);
  const isVideo = data.type === 'video';
  const onPressMute = () => {
    setIsMuted(!isMuted);
  };
  const [bookmarkId, setBookmarkId] = useState(data.bookmarkId);
  const saveBookmarkMutation = useBookmarkMemeMutation({});
  const deleteBookmarkMutation = useDeleteBookmarkMutation({});

  const onBookmarkPress = async () => {
    if (bookmarkId < 0) {
      const postId = data.postId;
      const { bookmarkId } = await saveBookmarkMutation.mutateAsync({ postId });
      setBookmarkId(bookmarkId);
    } else {
      await deleteBookmarkMutation.mutateAsync({ bookmarkId });
      setBookmarkId(-1);
      if (removeBookmark) {
        removeBookmark(data);
      }
    }
  };

  return (
    <CardFrame>
      {/* TODO: Replace hardcoded blurhash value with actual value. */}
      <CardContent
        shouldPlayVideo
        contentUrl={data.contentUrl}
        isMuted={isMuted}
        isVideo={isVideo}
        onPressShare={onSharePress}
      />

      {
        <View style={styles.actionBar}>
          <View style={styles.actionButtons}>
            <Pressable onPress={() => onSharePress(data)}>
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
      }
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
    </CardFrame>
  );
};

export default MemeCard;
