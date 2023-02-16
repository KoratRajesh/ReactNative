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

const NeumorphicColoredButton = ({
  children,
  color,
  testID,
  onPress,
  ...props
}: Props) => {
  const [isPressed, setIsPressed] = useState(false);

  const pressInHandler = () => setIsPressed(true);
  const pressOutHandler = () => setIsPressed(false);

  const contentStyle = { backgroundColor: color };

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
        <View style={styles.innerWrapper}>
          <View style={[styles.contentWrapper, contentStyle]}>{children}</View>
        </View>
      </NeumorphicView>
    </Pressable>
  );
};

export default NeumorphicColoredButton;
