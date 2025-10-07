import { CircularTimer, PrimaryButton, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import styles from './styles';
import { useEffect, useRef, useState } from 'react';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';

const ShortcutNudgeModal = ({
  timerSeconds,
  onClose,
  onClickTakeShortcut,
}: {
  timerSeconds: number;
  onClose: () => void;
  onClickTakeShortcut: () => void;
}) => {
  const [isCloseEnable, setIsCloseEnable] = useState(timerSeconds === 0);

  const onTapOutside = () => {
    if (isCloseEnable) onClose();
  };
  const onTimeout = () => {
    setIsCloseEnable(true);
  };

  const eventCalled = useRef(false);
  useEffect(() => {
    if (!eventCalled.current) {
      eventCalled.current = true;
      AnalyticsManager.logEvent({
        eventType: EventEnum.Shortcut,
        eventName: 'Warning nudge',
      });
    }
  }, []);

  return (
    <Pressable style={styles.outerWrapper} onPress={onTapOutside}>
      <View style={styles.contentWrapper}>
        <View style={styles.timerWrapper}>
          <CircularTimer
            circleFillColor={colors.primary.blueShadesBlue_10}
            crossIconColor={colors.typography.tDisabled}
            progressBgColor={colors.divider.dividerBlueDiv}
            progressColor={colors.primary.yaleBlue}
            seconds={timerSeconds}
            onClose={onClose}
            onTimeout={onTimeout}
          />
        </View>
        <View style={styles.wrapper}>
          <FastImage
            source={require('@images/shortcut/purchase-shortcut.webp')}
            style={styles.headerIcon}
          />
          <View style={styles.infoWrap}>
            <StyledText style={styles.titleText} variant="h3">
              Skip the memes!
            </StyledText>
            <StyledText style={styles.descriptionText}>
              See profiles directly. Without swiping
            </StyledText>
          </View>
          <PrimaryButton
            label="Take Shortcut now"
            onPress={onClickTakeShortcut}
          />
        </View>
      </View>
    </Pressable>
  );
};

export default ShortcutNudgeModal;
