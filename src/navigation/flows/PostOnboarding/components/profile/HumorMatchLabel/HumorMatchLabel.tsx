import { View } from 'react-native';

import FastImage from '@d11/react-native-fast-image';

import { StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';

const HumorMatchLabel = ({ matchPercent }: Props) => {
  return (
    <View style={styles.wrapper}>
      <FastImage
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
