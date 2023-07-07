import { View } from 'react-native';
import { Image } from 'expo-image';

import { StyledText } from '@components';

import { styles } from './styles';

import type { Props } from './types';

const ExtraMemes = ({ data }: Props) => {
  const renderedExtraMemes = data.map((item) => {
    return (
      <View key={item.path} style={styles.imageView}>
        <Image source={item.path} style={styles.image} />
      </View>
    );
  });

  return (
    <View style={styles.container}>
      {renderedExtraMemes}
      <View style={styles.addTile}>
        <StyledText>Hey</StyledText>
      </View>
    </View>
  );
};

export default ExtraMemes;
