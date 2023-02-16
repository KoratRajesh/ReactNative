import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { NeumorphicView } from '@schmoozedating/neumorphic-view';

import styles from './styles';
import { neumorphicShadows } from '@foundation';

import type { Props } from './types';

const lightShadow = {
  shadowColor: neumorphicShadows.outerLight.color,
  shadowOffset: [
    neumorphicShadows.outerLight.x,
    neumorphicShadows.outerLight.y,
  ] as [number, number],
  shadowOpacity: neumorphicShadows.outerLight.opacity,
  shadowRadius: neumorphicShadows.outerLight.radius,
};

const darkShadow = {
  shadowColor: neumorphicShadows.outerDark.color,
  shadowOffset: [
    neumorphicShadows.outerDark.x,
    neumorphicShadows.outerDark.y,
  ] as [number, number],
  shadowOpacity: neumorphicShadows.outerDark.opacity,
  shadowRadius: neumorphicShadows.outerDark.radius,
};

const NeumorphicButton = ({ children, testID, onPress, ...props }: Props) => {
  const [isPressed, setIsPressed] = useState(false);

  const pressInHandler = () => setIsPressed(true);
  const pressOutHandler = () => setIsPressed(false);

  return (
    <Pressable
      style={styles.wrapper}
      testID={testID}
      onPress={onPress}
      onPressIn={pressInHandler}
      onPressOut={pressOutHandler}
      {...props}
    >
      <NeumorphicView
        isButtonPressed={isPressed}
        outerShadows={[lightShadow, !isPressed ? darkShadow : null]}
      >
        <View style={styles.contentWrapper}>{children}</View>
      </NeumorphicView>
    </Pressable>
  );
};

export default NeumorphicButton;
