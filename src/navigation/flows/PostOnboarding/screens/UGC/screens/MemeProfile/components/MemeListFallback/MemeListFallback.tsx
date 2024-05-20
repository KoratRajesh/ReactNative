import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { StyledText } from '@components';

import styles from './styles';
import { Props } from './types';
import { colors } from '@foundation';

const MemeListFallback = ({ text }: Props) => {
  return (
    <View style={styles.wrapper}>
      <FastImage
        resizeMode="contain"
        source={require('@images/UGCFlow/cat-box.webp')}
        style={styles.catBox}
      />
      <View style={{ gap: 12, flex: 1, paddingHorizontal: 20 }}>
        <StyledText
          variant="b1-m"
          style={[
            styles.metaText,
            { color: colors._newColors.typography.vampireBlack },
          ]}
        >
          No memes
        </StyledText>
        <StyledText
          variant="b1"
          style={[
            styles.metaText,
            { color: colors._newColors.typography.onyx },
          ]}
        >
          {text}
        </StyledText>
      </View>
    </View>
  );
};

export default MemeListFallback;
