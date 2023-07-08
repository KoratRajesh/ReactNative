import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';

import { Show, StyledText } from '@components';

import { styles } from './styles';

import type { Props } from './types';
import { colors } from '@foundation';

const ExtraMemes = ({ data, setCurrentMeme, currentKey }: Props) => {
  const selectedMemeStyles = {
    borderColor: colors.steelBlue,
    borderWidth: 2,
  };
  const renderedExtraMemes = data.map((image) => {
    return (
      <Pressable
        key={image.local}
        style={[
          styles.imageView,
          currentKey === image.uuid ? selectedMemeStyles : null,
        ]}
        onPress={() => setCurrentMeme(image)}
      >
        <Image source={image.local} style={styles.image} />
      </Pressable>
    );
  });

  return (
    <View style={styles.container}>
      {renderedExtraMemes}
      <Show when={data.length < 4}>
        <View style={styles.addTile}>
          <StyledText>Hey</StyledText>
        </View>
      </Show>
    </View>
  );
};

export default ExtraMemes;
