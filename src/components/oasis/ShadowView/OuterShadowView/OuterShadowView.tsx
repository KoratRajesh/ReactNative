import { View } from 'react-native';

import styles from './styles';
import { borderRadii, outerShadows } from '@foundation';

import type { Props } from './types';

const OuterShadowView = ({
  boxStyle,
  children,
  wrapperStyle,
  borderRadius = borderRadii.md,
  shadowVariant = 'popUpCards',
}: Props) => {
  const borderRadiusStyle = { borderRadius };

  const shadow = outerShadows[shadowVariant];
  const appliedShadowStyle = {
    backgroundColor: shadow.color,
    opacity: shadow.opacity,
    transform: [{ translateX: shadow.x }, { translateY: shadow.y }],
  };

  return (
    <View style={[styles.wrapper, wrapperStyle]}>
      <View style={[styles.shadow, borderRadiusStyle, appliedShadowStyle]} />
      <View style={[styles.contentWrapper, borderRadiusStyle, boxStyle]}>
        {children}
      </View>
    </View>
  );
};

export default OuterShadowView;
