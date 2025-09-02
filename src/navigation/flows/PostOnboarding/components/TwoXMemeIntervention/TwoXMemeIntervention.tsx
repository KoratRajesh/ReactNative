import { View } from 'react-native';
import { type Props } from './types';

import styles from './styles';
import { BaseButton, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';

const TwoXMemeIntervention = ({ body1, title, onClose }: Props) => {
  return (
    <View style={styles.wrapper}>
      <FastImage
        resizeMode="contain"
        source={require('@images/match-recommendation-screen/two-x-profile.webp')}
        style={styles.image}
      />
      <View style={styles.textWrapper}>
        <StyledText style={styles.text} variant="h3">
          {title}
        </StyledText>
        <StyledText style={[styles.text, styles.onyxText]}>{body1}</StyledText>
      </View>
      <BaseButton label="Got it" onPress={onClose} />
    </View>
  );
};

export default TwoXMemeIntervention;
