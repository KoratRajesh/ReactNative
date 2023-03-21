import { Image, View } from 'react-native';

import { StyledText } from '../../../oasis';

import styles from './styles';

import type { Props } from './types';

const HumorMatchLabel = ({ matchPercent }: Props) => {
  return (
    <View style={styles.wrapper}>
      <Image
        source={require('@images/common/smile.webp')}
        style={styles.smile}
      />
      <StyledText style={styles.label} variant="b2-m">
        <StyledText style={styles.percent} variant="b2-m">
          {matchPercent.toFixed(1)}%
        </StyledText>{' '}
        Humor match score
      </StyledText>
    </View>
  );
};

export default HumorMatchLabel;
