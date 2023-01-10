import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { NeumorphicView } from '@schmoozedating/neumorphic-view';

import { styles } from './styles';
import { neumorphicShadows } from '@foundation';

import { Props } from './types';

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

const NeumorphicColoredButton = ({ children, color, onPress }: Props) => {
  const [isPressed, setIsPressed] = useState(false);

  const pressInHandler = () => setIsPressed(true);
  const pressOutHandler = () => {
    setIsPressed(false);
    if (onPress) {
      onPress();
    }
  };

  const contentStyle = { backgroundColor: color };

  return (
    <Pressable
      style={styles.wrapper}
      onPressIn={pressInHandler}
      onPressOut={pressOutHandler}
    >
      <NeumorphicView
        isButtonPressed={isPressed}
        outerShadows={[lightShadow, !isPressed ? darkShadow : null]}
      >
        <View style={styles.innerWrapper}>
          <View style={[styles.contentWrapper, contentStyle]}>{children}</View>
        </View>
      </NeumorphicView>
    </Pressable>
  );
};

export { NeumorphicColoredButton };
