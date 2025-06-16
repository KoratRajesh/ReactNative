import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { OuterShadowView } from '../ShadowView';
import StyledText from '../StyledText';

import states from './states';

import styles from './styles';
import { borderRadii } from '@foundation';

import type { Props } from './types';

const Toast = ({ label, type }: Props) => {
  const imageSource = states[type];

  return (
    <OuterShadowView
      borderRadius={borderRadii.sm}
      boxStyle={styles.wrapper}
      shadowVariant="popUpCards"
    >
      <View style={styles.imageWrapper}>
        <FastImage source={imageSource} style={styles.image} />
      </View>
      <StyledText style={styles.label} variant="b1-m">
        {label}
      </StyledText>
    </OuterShadowView>
  );
};

export default Toast;
