import { View } from 'react-native';

import { StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';

const PriceTile = () => {
  return (
    <View style={styles.priceTile}>
      <View style={{ flexDirection: 'row', gap: 12, alignSelf: 'center' }}>
        <StyledText style={{ color: colors.black }} variant="h1">
          ♾️
        </StyledText>
        <StyledText style={{ color: colors.onyxBlue }} variant="b1-m">
          Lifetime
        </StyledText>
      </View>
      <View style={{ flexDirection: 'column', gap: dimensions[1] }}>
        <View style={{ flexDirection: 'row', gap: dimensions[2] }}>
          <StyledText
            style={{ textDecorationLine: 'line-through' }}
            variant="b2"
          >
            ₹3,999
          </StyledText>
          <StyledText style={{ color: colors.blueTypo }} variant="b1-m">
            ₹1,499
          </StyledText>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <StyledText style={{ color: colors.black }} variant="c1-m">
            ₹1,499
          </StyledText>
        </View>
      </View>
    </View>
  );
};

export default PriceTile;
