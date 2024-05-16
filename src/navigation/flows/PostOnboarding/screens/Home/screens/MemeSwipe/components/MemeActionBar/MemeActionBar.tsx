import { View, Pressable } from 'react-native';
import { Props } from './types';
import styles from './styles';
import { BookmarkIcon, ShareIcon, Show, ReplayIcon } from '@components';
import { colors, dimensions } from '@foundation';

const MemeActionBar = ({
  bookmarkFillColor,
  onBookmarkPress,
  onSharePress,
  onReplayPress,
  showButtons,
}: Props) => {
  return (
    <View style={styles.actionBar}>
      <Show when={showButtons.replay}>
        <Pressable style={styles.buttonWrapper} onPress={onReplayPress}>
          <ReplayIcon
            color={colors._newColors.common.white}
            size={dimensions[5]}
          />
        </Pressable>
      </Show>
      <View style={styles.actionButtons}>
        <Show when={showButtons.shareAndBookmark}>
          <Pressable style={styles.buttonWrapper} onPress={onBookmarkPress}>
            <BookmarkIcon
              color={colors._newColors.common.white}
              fillColor={bookmarkFillColor}
              size={dimensions[5]}
            />
          </Pressable>
        </Show>
        <Pressable style={styles.buttonWrapper} onPress={onSharePress}>
          <ShareIcon
            color={colors._newColors.common.white}
            size={dimensions[5]}
          />
        </Pressable>
      </View>
    </View>
  );
};

export default MemeActionBar;
