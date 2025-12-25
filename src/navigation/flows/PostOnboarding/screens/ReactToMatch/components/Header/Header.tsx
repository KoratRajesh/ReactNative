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
import { useEffect, useState } from 'react';
import Tip from '@components/oasis/Tooltip/Tip';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';

const Header = ({
  onBackPress,
  onPressUndoSnooze,
  isUndoAvailable,
  customTitle,
}: Props) => {
  const [tipsShown, setTipsShown] = useState(true);
  useEffect(() => {
    let timeout1: ReturnType<typeof setTimeout>;
    let timeout2: ReturnType<typeof setTimeout>;
    const undoTipsShown =
      primitiveStorage.getBoolean(MetaInfoStorageKeys.UndoTipsShown) ?? false;
    if (!undoTipsShown) {
      timeout1 = setTimeout(() => {
        setTipsShown(false);
      }, 300);
      timeout2 = setTimeout(() => {
        primitiveStorage.set(MetaInfoStorageKeys.UndoTipsShown, true);
        setTipsShown(true);
      }, 4000);
    }
    return () => {
      clearTimeout(timeout1);
      clearTimeout(timeout2);
    };
  }, []);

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
