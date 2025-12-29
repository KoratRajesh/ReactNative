import { Pressable, View } from 'react-native';
import {
  TopNavIconButton,
  OutlinedText,
  BackWithShaftIcon,
  UndoIcon,
  Show,
  StyledText,
} from '@components';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import styles from './styles';
import { colors, dimensions } from '@foundation';
import type { Props } from './types';
import Tip from '@components/oasis/Tooltip/Tip';

const Header = ({
  onBackPress,
  onPressUndoSnooze,
  isUndoAvailable,
  customTitle,
  tipsShown,
  showUndo = false,
}: Props) => {
  return (
    <View style={styles.wrapper}>
      <TopNavIconButton
        icon={<BackWithShaftIcon size={dimensions[5]} />}
        size="md"
        onPress={onBackPress}
      />
      {customTitle ? (
        customTitle
      ) : (
        <OutlinedText variant="h2">Profile</OutlinedText>
      )}
      <Show when={showUndo}>
        <Pressable style={styles.undoIconWrap} onPress={onPressUndoSnooze}>
          <UndoIcon
            size={20}
            color={
              isUndoAvailable
                ? colors.primary.yaleBlue
                : colors.typography.blueDisabled
            }
          />
        </Pressable>
      </Show>
      <Show when={!tipsShown}>
        <TooltipUndoTips />
      </Show>
    </View>
  );
};

const TooltipUndoTips = () => {
  return (
    <Animated.View
      entering={FadeIn.duration(500)}
      exiting={FadeOut.duration(150)}
      style={styles.tooltipWrapper}
    >
      <View style={styles.tipWrapper}>
        <Tip color={colors.common.black} />
      </View>
      <View style={styles.toolTipTextWrapper}>
        <StyledText style={styles.tooltipText} variant="b2-m">
          Undo your last snooze to see again
        </StyledText>
      </View>
    </Animated.View>
  );
};

export default Header;
