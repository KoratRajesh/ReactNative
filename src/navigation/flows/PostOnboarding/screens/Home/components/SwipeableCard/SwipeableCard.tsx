import { Image, View } from 'react-native';

import { styles } from './styles';

import { Props } from './types';

const SwipeableCard = ({ url }: Props) => {
  return (
    <View style={styles.wrapper}>
      <Image
        resizeMethod="scale"
        resizeMode="contain"
        source={{ uri: url }}
        style={{ flex: 1 }}
      />
    </View>
  );
};

export { SwipeableCard };
