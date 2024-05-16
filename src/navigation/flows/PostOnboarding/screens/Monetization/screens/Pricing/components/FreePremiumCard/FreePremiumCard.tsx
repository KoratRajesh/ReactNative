import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { ArrowIcon, StyledText } from '@components';
import { colors } from '@foundation';

import styles from './styles';
import type { Props } from './types';

const FreePremiumCard = ({ uri, text, onPress }: Props) => {
  const words = text.split(' ');
  const i = words.indexOf('FREE');
  const indexToHighlight = [i - 1, i, i + 1];

  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <FastImage resizeMode="contain" source={{ uri }} style={styles.image} />
      <View style={{ flexDirection: 'row', flex: 1, flexWrap: 'wrap' }}>
        {words.map((word, index) => (
          <StyledText
            // eslint-disable-next-line react/no-array-index-key
            key={index}
            variant={indexToHighlight.includes(index) ? 'b2-b' : 'b2-m'}
            style={{
              color: indexToHighlight.includes(index)
                ? colors._newColors.primary.yaleBlue
                : colors._newColors.typography.onyx,
            }}
          >
            {word + ' '}
          </StyledText>
        ))}
      </View>
      <ArrowIcon color={colors._newColors.primary.yaleBlue} />
    </Pressable>
  );
};

export default FreePremiumCard;
