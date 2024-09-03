import { View, Pressable } from 'react-native';
import { Props } from './types';
import styles from './styles';
import {
  BookmarkIcon,
  ShareIcon,
  Show,
  ReplayIcon,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useVariableValue } from '@devcycle/react-native-client-sdk';

const MemeActionBar = ({
  bookmarkFillColor,
  onBookmarkPress,
  onSharePress,
  onReplayPress,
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
      <StyledText style={{ color: colors.common.white }} variant="b1">
        Share
      </StyledText>
    </Pressable>
  );

  return (
    <View style={styles.actionBar}>
      <Show when={showButtons.replay}>
        <Pressable
          style={[styles.buttonWrapper, blackBgStyles]}
          onPress={onReplayPress}
        >
          <ReplayIcon color={colors.common.white} size={dimensions[5]} />
        </Pressable>
      </Show>
      <View style={styles.actionButtons}>
        <Show when={showButtons.shareAndBookmark}>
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
        <Show fallback={shareBtn} when={showShareTextValue}>
          <Pressable
            style={[styles.buttonWrapper, blackBgStyles]}
            onPress={onShare}
          >
            <ShareIcon color={colors.common.white} size={dimensions[5]} />
          </Pressable>
        </Show>
      </View>
    </View>
  );
};

export default MemeActionBar;
