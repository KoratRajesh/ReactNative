import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { StyledText } from '@components';

import styles from './styles';
import { Props } from './types';

const BenefitTile = ({ iconUrl, text }: Props) => {
  return (
    <View style={styles.wrapper}>
      <FastImage
        resizeMode="contain"
        source={{ uri: iconUrl }}
        style={styles.image}
      />
      <StyledText style={styles.text} variant="b2-m">
        {text}
      </StyledText>
    </View>
  );
};

export default BenefitTile;
