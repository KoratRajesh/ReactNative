import { View } from 'react-native';

import { OutlinedText } from '../OutlinedText';

import styles from './styles';
import { stroke, typographyShadows } from '@foundation';

import { Props } from './types';

const ShadowOutlinedText = ({
  outlineThickness = stroke.lg,
  shadowVariant = 'lg',
  ...props
}: Props) => {
  const shadowProperties = typographyShadows[shadowVariant];

  const shadowStyle = { color: shadowProperties.color };
  const shadowWrapperStyle = {
    transform: [
      { translateX: shadowProperties.x },
      { translateY: shadowProperties.y },
    ],
  };

  return (
    <View style={styles.wrapper}>
      <View style={[styles.shadowWrapper, shadowWrapperStyle]}>
        <OutlinedText
          outlineThickness={outlineThickness}
          {...props}
          selectable={false}
          style={shadowStyle}
        />
      </View>
      <OutlinedText outlineThickness={outlineThickness} {...props} />
    </View>
  );
};

export { ShadowOutlinedText };
