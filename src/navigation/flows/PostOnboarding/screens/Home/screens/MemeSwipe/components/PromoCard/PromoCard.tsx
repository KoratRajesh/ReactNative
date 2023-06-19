import { View } from 'react-native';

// import { StyledText } from '@components';
import CardFrame from '../CardFrame';
import CardContent from '../CardContent';

import styles from './styles';
// import { colors } from '@foundation';

import type { Props } from './types';

const PromoCard = ({ data, isFirst }: Props) => {
  const isVideo = data.type === 'video';

  return (
    <CardFrame>
      {/* TODO: Replace hardcoded blurhash value with actual value. */}
      <CardContent
        blurhash="9JCZRy01"
        // isMuted={d}
        contentUrl={data.contentUrl}
        isVideo={isVideo}
        shouldPlayVideo={isFirst}
      />
      <View style={styles.actionBar}>{/* TODO: Add press listener */}</View>
    </CardFrame>
  );
};

export default PromoCard;
