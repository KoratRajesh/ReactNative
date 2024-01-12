import FastImage from 'react-native-fast-image';
import { View } from 'react-native';

import { StyledText } from '@components';

import type { Props } from './types';
import { styles } from './styles';

const Guideline = ({ item }: Props) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.imageWrapper}>
        <FastImage
          resizeMode="contain"
          source={{ uri: item.iconUrl }}
          style={styles.image}
        />
      </View>
      <StyledText style={styles.text} variant="b2">
        {item.text}
      </StyledText>
    </View>
  );
};

export default Guideline;
