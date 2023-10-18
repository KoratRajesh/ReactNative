import { View } from 'react-native';
import type { Props } from './types';
import FastImage from 'react-native-fast-image';
import { StyledText } from '@components';
import styles from './styles';

const MemeInfo = ({ imageUri }: Props) => {
  return (
    <View style={styles.wrapper}>
      <FastImage source={{ uri: imageUri }} style={styles.memeImage} />
      <View style={styles.textGroup}>
        <StyledText variant="h4">What is this meme about?</StyledText>
        <StyledText variant="b2-m">Select 1 or 2 categories</StyledText>
      </View>
    </View>
  );
};

export default MemeInfo;
