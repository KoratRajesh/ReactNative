import { Platform, Pressable, View } from 'react-native';
import { StyledText } from '@components';
import styles from './styles';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import Tip from '@components/oasis/Tooltip/Tip';
import { colors } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useEffect, useRef } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';

const ShortcutIntroduction = ({
  onPressShortcutTab,
  onClose,
}: {
  onClose: () => void;
  onPressShortcutTab: () => void;
}) => {
  const { bottom } = useSafeAreaInsets();

  const eventCalled = useRef(false);
  const callEvent = () => {
    if (!eventCalled.current) {
      eventCalled.current = true;
      AnalyticsManager.logEvent({
        eventType: EventEnum.MemeFeed,
        eventName: 'SC tooltip appeared',
      });
    }
  };

  useEffect(() => {
    callEvent();
  }, []);

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <Animated.View
        entering={FadeIn.duration(500)}
        exiting={FadeOut.duration(200)}
        style={[
          styles.toolTipWrapper,
          { bottom: Platform.OS === 'ios' ? 28 : bottom + 20 },
        ]}
      >
        <Pressable
          style={styles.toolTipTextWrapper}
          onPress={onPressShortcutTab}
        >
          <StyledText style={{ color: colors.common.white }}>
            A Shortcut ready for you!
          </StyledText>
        </Pressable>
        <View style={styles.tipWrapper}>
          <Tip color={colors.common.black} size={8} tipPosition="down" />
        </View>
        <Pressable style={styles.iconTab} onPress={onPressShortcutTab} />
      </Animated.View>
    </View>
  );
};

export default ShortcutIntroduction;
