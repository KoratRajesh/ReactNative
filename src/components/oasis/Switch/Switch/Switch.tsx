import { useSharedValue } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import BaseSwitch from '../BaseSwitch';
import { InnerShadowView } from '../../ShadowView';

import styles from './styles';
import { innerShadows } from '@foundation';

import type { Props } from './types';

const shadow = innerShadows.xs;
const shadowOffset = {
  x: shadow.x,
  y: shadow.y,
};

const Switch = ({
  variant = 'experimental',
  isSelected,
  onChange,
  initialTransitionEnabled = true,
}: Props) => {
  const translateX = useSharedValue(0);
  const experimentalStyles =
    variant === 'experimental'
      ? isSelected
        ? styles.experimentalSelectedThumb
        : styles.experimentalUnselectedThumb
      : null;
  const blueBgStyles =
    variant === 'experimental_blue_bg'
      ? isSelected
        ? styles.experimentalSelectedThumb
        : styles.experimentalUnselectedThumb
      : null;
  const overallStyles = {
    ...styles.thumb,

    ...(variant === 'experimental' ? experimentalStyles : {}),
    ...(variant === 'experimental_blue_bg' ? blueBgStyles : {}),
  };

  return (
    <BaseSwitch
      initialTransitionEnabled={initialTransitionEnabled}
      isSelected={isSelected}
      translateX={translateX}
      variant={variant}
      thumb={
        <InnerShadowView shadowOffset={shadowOffset} style={overallStyles} />
      }
      onChange={(val) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onChange(val);
      }}
    />
  );
};

export default Switch;
