import { Pressable, View } from 'react-native';
import styles from './styles';
import { CrossIcon, Show, StyledText, TickIcon } from '@components';
import { colors, dimensions } from '@foundation';
import { Props } from './types';
import { useState } from 'react';
import * as Haptics from 'expo-haptics';
import Animated, { LinearTransition } from 'react-native-reanimated';

const ItsMeOrNotButton = ({ onTapNotMe, onTapThatsMe }: Props) => {
  const [isOnTapThatsme, setIsOnTapThatsme] = useState(false);
  const onTapItsMe = () => {
    setIsOnTapThatsme(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTimeout(() => {
      if (onTapThatsMe) onTapThatsMe();
    }, 300);
  };

  return (
    <View style={styles.wrapper}>
      <Show when={!isOnTapThatsme}>
        <>
          <Pressable style={styles.buttonWrapper} onPress={onTapNotMe}>
            <CrossIcon
              color={colors.semantics.cinnamonRedRed_1}
              size={dimensions[6]}
            />
            <StyledText style={styles.buttonText} variant="b2">
              Not me
            </StyledText>
          </Pressable>
          <View style={styles.pipe} />
        </>
      </Show>
      <Animated.View
        layout={LinearTransition.duration(200)}
        style={styles.thatsMeWrap}
      >
        <Pressable style={styles.buttonWrapper} onPress={onTapItsMe}>
          <TickIcon
            color={colors.semantics.aquaGreenGreen_1}
            size={dimensions[5]}
          />
          <StyledText
            variant="b2"
            style={[
              styles.buttonText,
              isOnTapThatsme && { color: colors.background.tidalGreen },
            ]}
          >
            That’s me
          </StyledText>
        </Pressable>
      </Animated.View>
    </View>
  );
};

export default ItsMeOrNotButton;
