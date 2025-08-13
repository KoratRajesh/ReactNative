import { StyledText } from '@components';
import Tip from '@components/oasis/Tooltip/Tip';
import { colors } from '@foundation';
import { Pressable, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import styles from './styles';
import { useCallback, useEffect } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const InsightIntroTooltip = ({
  onClose,
  onPressInsightTab,
}: {
  onClose: () => void;
  onPressInsightTab: () => void;
}) => {
  const { top } = useSafeAreaInsets();
  const update = useCallback(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  useEffect(() => {
    update();
  }, [update]);

  return (
    <Animated.View
      entering={FadeIn.duration(500)}
      exiting={FadeOut.duration(200)}
      style={[styles.toolTipWrapper, { top }]}
    >
      <Pressable style={styles.iconTab} onPress={onPressInsightTab} />
      <View style={styles.tipWrapper}>
        <Tip color={colors.common.black} size={6} tipPosition="up" />
      </View>
      <Pressable style={styles.toolTipTextWrapper} onPress={onPressInsightTab}>
        <StyledText style={{ color: colors.common.white }} variant="b2-m">
          You can find your personality here!
        </StyledText>
      </Pressable>
    </Animated.View>
  );
};

export default InsightIntroTooltip;
