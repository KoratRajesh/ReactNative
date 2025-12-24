import { Animated, View } from 'react-native';
import { useEffect, useRef } from 'react';
import styles from './styles';
import { Props } from './types';
import { HighlightedText, StyledText, UndoIcon } from '@components';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@foundation';
import FastImage from '@d11/react-native-fast-image';

const UndoSnoozeWidget = ({
  name = 'Ritvik',
  showUndoWidget,
  style,
  isHeaderVisible,
}: Props) => {
  if (showUndoWidget)
    return <UndoWidget isHeaderVisible={isHeaderVisible} name={name} />;
  return (
    <View style={[styles.wrapper, style]}>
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
          style={styles.image}
          source={{
            uri: 'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/user-media_5302beb3-88be-4522-9579-fe1f72f1ad84.jpg',
          }}
        />
        <View style={styles.undoIconWrap}>
          <UndoIcon size={10} />
        </View>
      </View>
    </View>
  );
};

const UndoWidget = ({
  isHeaderVisible,
  name,
}: {
  isHeaderVisible: boolean;
  name: string;
}) => {
  const slideAnim = useRef(new Animated.Value(70)).current;
  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [slideAnim]);

  if (isHeaderVisible)
    return (
      <View style={styles.undoFullWidth}>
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
      </View>
    );

  return (
    <Animated.View
      style={[styles.undoWidget, { transform: [{ translateX: slideAnim }] }]}
    >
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
    </Animated.View>
  );
};

export default UndoSnoozeWidget;
