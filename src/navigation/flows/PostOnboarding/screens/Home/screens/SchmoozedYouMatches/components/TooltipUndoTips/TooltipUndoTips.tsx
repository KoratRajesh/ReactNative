import { View, ViewStyle } from 'react-native';
import { useState } from 'react';
import { useIsFocused } from '@react-navigation/native';
import { useEffect } from 'react';
import { useFetchInitData, useInitDataMutation } from '@hooks';
import { StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import styles from './styles';

const TooltipUndoTips = ({
  wrapperStyle,
  isAvailable,
}: {
  wrapperStyle?: ViewStyle;
  isAvailable: boolean;
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const isFocused = useIsFocused();
  const { data: initData } = useFetchInitData();
  const { mutate: initMutate } = useInitDataMutation();

  useEffect(() => {
    let showTimeout: ReturnType<typeof setTimeout>;
    let hideTimeout: ReturnType<typeof setTimeout>;
    const undoTipsShown = initData?.userAppConfig?.undoTipsShown ?? false;

    if (!isAvailable) {
      setIsVisible(false);
      return;
    }

    if (!undoTipsShown && isFocused) {
      showTimeout = setTimeout(() => {
        setIsVisible(true);
        hideTimeout = setTimeout(() => {
          initMutate({ undoTipsShown: true });
          setIsVisible(false);
        }, 3000);
      }, 1000);
    }

    return () => {
      clearTimeout(showTimeout);
      clearTimeout(hideTimeout);
    };
  }, [
    isAvailable,
    isFocused,
    initData?.userAppConfig?.undoTipsShown,
    initMutate,
  ]);

  if (!isVisible) return null;

  return (
    <Animated.View
      entering={FadeIn.duration(500)}
      exiting={FadeOut.duration(150)}
      style={[styles.tooltipWrapper, wrapperStyle]}
    >
      <FastImage
        resizeMode="contain"
        source={require('@images/common/black-tip.webp')}
        style={styles.tipIcon}
      />
      <View style={styles.toolTipTextWrapper}>
        <StyledText style={styles.tooltipText} variant="b2-m">
          Undo your last snooze to see again
        </StyledText>
      </View>
    </Animated.View>
  );
};
export default TooltipUndoTips;
