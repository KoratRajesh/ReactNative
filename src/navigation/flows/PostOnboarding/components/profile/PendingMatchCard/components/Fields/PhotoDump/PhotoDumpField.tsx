import { Dimensions, View } from 'react-native';
import { InteractiveCarousel, StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';
import { dimensions } from '@foundation';

const PhotoDumpField = ({ data, ownerName }: Props) => {
  const modalTitle = `${ownerName}'s photo dump`;
  const imageWidth = Dimensions.get('screen').width - dimensions[10];
  const photos = data.map((pic) => pic.photoUrl).slice(1);
  return (
    <View style={styles.contentWrapper}>
      <StyledText style={styles.title} variant="b1-m">
        My photo dump
      </StyledText>
      <InteractiveCarousel
        loop
        paginationEnabled
        data={photos}
        imageHeight={400}
        imageWidth={imageWidth}
        modalTitle={modalTitle}
      />
    </View>
  );
};

export default PhotoDumpField;
