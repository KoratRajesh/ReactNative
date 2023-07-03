import { Dimensions, View } from 'react-native';

import { InteractiveCarousel, StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';
import { dimensions } from '@foundation';

const MemesField = ({ data, ownerName }: Props) => {
  const modalTitle = `${ownerName}'s Memes`;
  const imageWidth = Dimensions.get('screen').width - dimensions[10];

  return (
    <View style={styles.contentWrapper}>
      <StyledText style={styles.title} variant="h4">
        My life in memes
      </StyledText>
      <InteractiveCarousel
        loop
        paginationEnabled
        data={data}
        imageHeight={400}
        imageWidth={imageWidth}
        modalTitle={modalTitle}
        variant="shadow"
      />
    </View>
  );
};

export default MemesField;
