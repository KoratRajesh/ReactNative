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
  const analyticsFn = (index: number, showModalFn = false) => {
    if (showModalFn) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'Expand Pictures',
        properties: { otherUserId, index: index + 1 },
      });
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchRecCard,
        eventName: 'Tap on Pictures',
        properties: { otherUserId, index: index + 1 },
      });
    }
  };
  return (
    <View style={styles.contentWrapper}>
      <StyledText style={styles.title} variant="b1-m">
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
