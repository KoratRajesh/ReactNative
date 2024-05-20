import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { StyledText } from '@components';
import { colors } from '@foundation';

import styles from './styles';
import { Props } from './types';
import { useMemo } from 'react';

const CommonSection = ({ commonItems }: Props) => {
  const commonData = useMemo(() => {
    if (commonItems.artists.length > 0) {
      return {
        key: 'artists',
        data: commonItems.artists,
        metaText: 'You have an artist match!',
      };
    } else {
      return {
        key: 'watchlist',
        data: commonItems.watchlist,
        metaText: 'You have a binge list match!',
      };
    }
  }, [commonItems.artists, commonItems.watchlist]);
  return (
    <View style={styles.wrapper}>
      <FastImage
        source={{ uri: commonData.data[0].thumbnailUrl }}
        style={[
          { aspectRatio: commonData.key === 'watchlist' ? 1 / 1.5 : 1 },
          styles.image,
        ]}
      />
      <StyledText style={styles.text} variant="b2-m">
        <StyledText
          variant="b2-b"
          style={[
            styles.text,
            { color: colors._newColors.typography.vampireBlack },
          ]}
        >
          {commonData.metaText}{' '}
        </StyledText>
        Talk about {commonData.data[0].name}
      </StyledText>
    </View>
  );
};

export default CommonSection;
