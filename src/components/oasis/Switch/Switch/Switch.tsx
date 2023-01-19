import { useSharedValue } from 'react-native-reanimated';

import { BaseSwitch } from '../BaseSwitch';
import { ShadowView } from '../../ShadowView';

import { styles } from './styles';
import { innerShadows } from '@foundation';

import { Props } from './types';

const shadow = innerShadows['xs'];
const shadowOffset = {
  x: shadow.x,
  y: shadow.y,
};

// TODO: Add story for this component.
const Switch = (props: Props) => {
  const translateX = useSharedValue(0);

  return (
    <BaseSwitch
      thumb={<ShadowView shadowOffset={shadowOffset} style={styles.thumb} />}
      translateX={translateX}
      {...props}
    />
  );
};

export { Switch };
