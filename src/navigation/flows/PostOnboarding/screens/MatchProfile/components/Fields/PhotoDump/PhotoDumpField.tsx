import { Dimensions, View } from 'react-native';
import { InteractiveCarousel, StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';
import { dimensions } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';

const PhotoDumpField = ({ data, ownerName, otherUserId }: Props) => {
  const modalTitle = `${ownerName}'s photo dump`;
  const imageWidth = Dimensions.get('screen').width - dimensions[10];
  const photos = data.map((pic) => pic.photoUrl);
  const analyticsFn = (index: number) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.Chatroom,
      eventName: 'Tap on Pictures',
      properties: { otherUserId, index: index + 1 },
    });
  };
  return (
    <View style={styles.contentWrapper}>
      <StyledText style={styles.title} variant="h4">
        My photo dump
      </StyledText>
      <InteractiveCarousel
        loop
        paginationEnabled
        analyticsFn={analyticsFn}
        data={photos}
        imageHeight={400}
        imageWidth={imageWidth}
        modalTitle={modalTitle}
      />
    </View>
  );
};

export default PhotoDumpField;
