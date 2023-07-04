import { Dimensions, View } from 'react-native';

import { InteractiveCarousel, StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';
import { dimensions } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';

const MemesField = ({ data, ownerName, otherUserId }: Props) => {
  const modalTitle = `${ownerName}'s Memes`;
  const imageWidth = Dimensions.get('screen').width - dimensions[10];
  const analyticsFn = (index: number) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchRecCard,
      eventName: 'Tap on Memes',
      properties: { otherUserId, index: index + 1 },
    });
  };
  return (
    <View style={styles.contentWrapper}>
      <StyledText style={styles.title} variant="h4">
        My life in memes
      </StyledText>
      <InteractiveCarousel
        loop
        paginationEnabled
        analyticsFn={analyticsFn}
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
