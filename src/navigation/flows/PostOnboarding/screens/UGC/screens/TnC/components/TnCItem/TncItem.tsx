import { Image } from 'expo-image';
import { View } from 'react-native';

import { StyledText } from '@components';

import type { Props } from './types';
import { styles } from './styles';

const TncItem = ({ item }: Props) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.imageWrapper}>
        <Image source={item.iconUrl} style={styles.image} />
      </View>
      <StyledText style={styles.text} variant="b2">
        {item.text}
      </StyledText>
    </View>
  );
};

export default TncItem;
