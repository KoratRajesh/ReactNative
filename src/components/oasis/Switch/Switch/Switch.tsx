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

const Switch = ({ variant = 'v1', isSelected, onChange }: Props) => {
  const translateX = useSharedValue(0);
  const experimentalStyles =
    variant === 'experimental'
      ? isSelected
        ? styles.experimentalSelectedThumb
        : styles.experimentalUnselectedThumb
      : null;

  return (
    <BaseSwitch
      isSelected={isSelected}
      translateX={translateX}
      variant={variant}
      thumb={
        <InnerShadowView
          shadowOffset={shadowOffset}
          style={{ ...styles.thumb, ...experimentalStyles }}
        />
      }
      onChange={(val) => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onChange(val);
      }}
    />
  );
};

export default Switch;
