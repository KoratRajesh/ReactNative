import { LayoutAnimation, Pressable, View } from 'react-native';
import styles from './styles';
import { CrossIcon, Show, StyledText, TickIcon } from '@components';
import { colors, dimensions } from '@foundation';
import { Props } from './types';
import { useState } from 'react';
import * as Haptics from 'expo-haptics';

const ItsMeOrNotButton = ({ onTapNotMe, onTapThatsMe }: Props) => {
  const [isOnTapThatsme, setIsOnTapThatsme] = useState(false);
  const onTapItsMe = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsOnTapThatsme(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTimeout(() => {
      if (onTapThatsMe) onTapThatsMe();
    }, 1000);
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
      <Pressable style={styles.buttonWrapper} onPress={onTapItsMe}>
        <TickIcon
          color={colors.semantics.aquaGreenGreen_1}
          size={dimensions[5]}
        />
        <StyledText style={styles.buttonText} variant="b2">
          That’s me
        </StyledText>
      </Pressable>
    </View>
  );
};

export default ItsMeOrNotButton;
