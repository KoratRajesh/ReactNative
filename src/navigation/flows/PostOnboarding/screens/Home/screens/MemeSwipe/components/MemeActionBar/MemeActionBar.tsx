import { View, Pressable } from 'react-native';
import { Props } from './types';
import styles from './styles';
import { BookmarkIcon, MenuHorizontalIcon, ShareIcon, Show } from '@components';
import { colors, dimensions } from '@foundation';
import { useVariableValue } from '@devcycle/react-native-client-sdk';

const MemeActionBar = ({
  bookmarkFillColor,
  onBookmarkPress,
  onSharePress,
  onMenuPress,
  showButtons,
}: Props) => {
  const showShareTextValue = useVariableValue('show-share-txt', false);
  const showBlackBgShare = useVariableValue('show-black-bg-share', false);

  const blackBgStyles = showBlackBgShare
    ? { backgroundColor: colors.common.black }
    : null;

  const onShare = () => onSharePress(showShareTextValue, showBlackBgShare);

  const shareBtn = (
    <Pressable style={[styles.flatBtnWrapper, blackBgStyles]} onPress={onShare}>
      <ShareIcon color={colors.common.white} size={dimensions[5]} />
    </Pressable>
  );

  return (
    <View style={styles.actionBar}>
      <View style={styles.actionButtons}>
        <Show fallback={shareBtn} when={showShareTextValue}>
          <Pressable
            style={[styles.buttonWrapper, blackBgStyles]}
            onPress={onShare}
          >
            <ShareIcon color={colors.common.white} size={dimensions[5]} />
          </Pressable>
        </Show>
        <Show when={showButtons}>
          <Pressable
            style={[styles.buttonWrapper, blackBgStyles]}
            onPress={onBookmarkPress}
          >
            <BookmarkIcon
              color={colors.common.white}
              fillColor={bookmarkFillColor}
              size={dimensions[5]}
            />
          </Pressable>
        </Show>
        <Pressable
          style={[styles.buttonWrapper, blackBgStyles]}
          onPress={onMenuPress}
        >
          <View style={{ transform: [{ rotate: '90deg' }] }}>
            <MenuHorizontalIcon
              color={colors.common.white}
              size={dimensions[5]}
            />
          </View>
        </Pressable>
      </View>
    </View>
  );
};

export default MemeActionBar;
