import { Pressable, View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import { HighlightedText, StyledText, UndoIcon } from '@components';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@foundation';
import FastImage from '@d11/react-native-fast-image';
import { useCallback, useEffect, useRef } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';

const UndoSnoozeWidget = ({
  name,
  photoUrl,
  showUndoWidget,
  style,
  isShowFullWidget,
  onPressUndo,
  undos,
  variant,
}: Props) => {
  const nudgeAppearedEventRef = useRef(false);
  const callEvent = useCallback(
    ({ forClick }: { forClick: boolean }) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MemeScreen,
        eventName: forClick
          ? 'Undo Snooze Nudge Clicked'
          : 'Undo Snooze Nudge Appeared',
        properties: {
          undo_balance: undos,
          screen_ab_exp_variant: variant,
        },
      });
    },
    [undos, variant]
  );

  const handleUndoClick = () => {
    callEvent({ forClick: true });
    onPressUndo();
  };

  useEffect(() => {
    if (!nudgeAppearedEventRef.current) {
      nudgeAppearedEventRef.current = true;
      callEvent({ forClick: false });
    }
  }, [callEvent]);

  if (isShowFullWidget)
    return (
      <Pressable style={styles.undoFullWidth} onPress={handleUndoClick}>
        <View style={styles.undoTitleWrap}>
          <StyledText style={styles.undoTitle} variant="b2-m">
            🩵 Undo Snooze?
          </StyledText>
          <HighlightedText
            exactMatch
            color={colors.primary.yaleBlue}
            colorVariant="b2-m"
            coloredWords={[name]}
            normalColor={colors.typography.vampireBlack}
            style={{ flex: 1 }}
            text={`Snoozed by mistake? Undo the snooze and see ${name} again.`}
            variant="b2-m"
          />
        </View>
        <View style={[styles.undoWidget, styles.undoWrap]}>
          <LinearGradient
            colors={['#0E5E91', '#0D3B5C']}
            style={styles.bgGradient}
          />
          <UndoIcon color={colors.background.tidalGreen} size={16} />
          <StyledText
            style={{ color: colors.common.white, textAlign: 'center' }}
            variant="c1-m"
          >
            {`Undo \nsnooze`}
          </StyledText>
        </View>
      </Pressable>
    );

  if (showUndoWidget)
    return (
      <Pressable style={styles.undoWidget} onPress={handleUndoClick}>
        <LinearGradient
          colors={['#0E5E91', '#0D3B5C']}
          style={styles.bgGradient}
        />
        <UndoIcon color={colors.background.tidalGreen} size={16} />
        <StyledText
          style={{ color: colors.common.white, textAlign: 'center' }}
          variant="c1-m"
        >
          {`Undo \nsnooze`}
        </StyledText>
      </Pressable>
    );

  return (
    <Pressable style={[styles.wrapper, style]} onPress={handleUndoClick}>
      <LinearGradient
        colors={['#0E5E91', '#0D3B5C']}
        style={styles.bgGradient}
      />
      <HighlightedText
        exactMatch
        color={colors.background.tidalGreen}
        colorVariant="b2-m"
        coloredWords={[name]}
        normalColor={colors.common.white}
        style={{ flex: 1 }}
        text={`Snoozed by mistake? Undo the snooze and see ${name} again.`}
        variant="b2-m"
      />
      <View>
        <FastImage
          resizeMode="cover"
          source={{ uri: photoUrl }}
          style={styles.image}
        />
        <View style={styles.undoIconWrap}>
          <UndoIcon size={10} />
        </View>
      </View>
    </Pressable>
  );
};

export default UndoSnoozeWidget;
