import { View } from 'react-native';
import { useMemo } from 'react';
import FastImage from 'react-native-fast-image';

import { Show, StyledText } from '@components';
import { colors } from '@foundation';
import { Interest } from '@types';

import styles from './styles';
import { Props } from './types';

const CommonSection = ({ commonItems }: Props) => {
  const commonData = useMemo(() => {
    const values = Object.values(commonItems);
    const hasData = values.some((value) => value.length > 0);
    if (!hasData)
      return { hasData, data: [] as Interest[], key: 'NA', metaText: '' };
    if (commonItems.watchlist.length > 0) {
      return {
        hasData,
        data: commonItems.watchlist,
        key: 'watchlist',
        metaText: 'You have a binge list match!',
      };
    } else {
      return {
        hasData,
        data: commonItems.artists,
        key: 'artists',
        metaText: 'You have an artist match!',
      };
    }
  }, [commonItems]);
  return (
    <Show when={commonData.hasData}>
      <View style={styles.wrapper}>
        <FastImage
          resizeMode="contain"
          source={{ uri: commonData.data[0].thumbnailUrl }}
          style={[
            { aspectRatio: commonData.key === 'watchlist' ? 1 / 1.5 : 1 },
            styles.image,
          ]}
        />
        <StyledText style={styles.text} variant="b2-b">
          <StyledText
            style={[styles.text, { color: colors.vampireBlack }]}
            variant="b2-b"
          >
            {commonData.metaText}{' '}
          </StyledText>
          Talk about {commonData.data[0].name}
        </StyledText>
      </View>
    </Show>
  );
};

export default CommonSection;
