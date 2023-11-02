import { View, Pressable } from 'react-native';
import { Props } from './types';
import styles from './styles';
import { BookmarkIcon, ShareIcon, Show } from '@components';
import { colors, dimensions } from '@foundation';

const MemeActionBar = ({
  bookmarkFillColor,
  onBookmarkPress,
  onSharePress,
  showButtons,
  type,
}: Props) => {
  console.log({ type });
  return (
    <View style={styles.actionBar}>
      <View style={styles.actionButtons}>
        <Show when={showButtons}>
          <Pressable style={styles.buttonWrapper} onPress={onBookmarkPress}>
            <BookmarkIcon
              color={colors.white}
              fillColor={bookmarkFillColor}
              size={dimensions[5]}
            />
          </Pressable>
        </Show>
        <Pressable style={styles.buttonWrapper} onPress={onSharePress}>
          <ShareIcon color={colors.white} size={dimensions[5]} />
        </Pressable>
      </View>
    </View>
  );
};

export default MemeActionBar;
