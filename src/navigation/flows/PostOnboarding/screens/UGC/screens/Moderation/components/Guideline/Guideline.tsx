import { View } from 'react-native';

import { StyledText } from '@components';

import type { Props } from './types';
import { styles } from './styles';
import FastImage from 'react-native-fast-image';

const Guideline = ({ item }: Props) => {
  console.log({ item });
  return (
    <View style={styles.wrapper}>
      <View style={styles.imageWrapper}>
        {item.icon ? <StyledText>{item.icon}</StyledText> : null}
        {item.iconUrl ? (
          <FastImage
            resizeMode="contain"
            source={{ uri: item.iconUrl }}
            style={styles.image}
          />
        ) : null}
      </View>
      <StyledText style={styles.text} variant="b2">
        {item.text}
      </StyledText>
    </View>
  );
};

export default Guideline;
