import { Pressable, View } from 'react-native';

import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import { Show } from '@components';
import styles from './styles';

const MemeActionBar = ({
  isBookmarked,
  onBookmarkPress,
  onSharePress,
  onMenuPress,
  showButtons,
}: Props) => {
  const showShareTextValue = true;
  const showBlackBgShare = false;
  const onShare = () => onSharePress(showShareTextValue, showBlackBgShare);

  return (
    <View style={styles.actionBar}>
      <View style={styles.actionButtons}>
        <Pressable style={styles.buttonWrapper} onPress={onShare}>
          <FastImage
            source={require('@images/common/share.webp')}
            style={styles.buttonIcon}
          />
        </Pressable>
        <Show when={showButtons}>
          <Pressable style={styles.buttonWrapper} onPress={onBookmarkPress}>
            <FastImage
              style={styles.buttonIcon}
              source={
                isBookmarked
                  ? require('@images/common/bookmark-fill.webp')
                  : require('@images/common/bookmark.webp')
              }
            />
          </Pressable>
        </Show>
        <Pressable style={styles.buttonWrapper} onPress={onMenuPress}>
          <FastImage
            source={require('@images/common/menu.webp')}
            style={styles.buttonIcon}
          />
        </Pressable>
      </View>
    </View>
  );
};

export default MemeActionBar;
