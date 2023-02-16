import { useSharedValue } from 'react-native-reanimated';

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

// TODO: Add story for this component.
const Switch = (props: Props) => {
  const translateX = useSharedValue(0);

  return (
    <BaseSwitch
      translateX={translateX}
      thumb={
        <InnerShadowView shadowOffset={shadowOffset} style={styles.thumb} />
      }
      {...props}
    />
  );
};

export default Switch;
