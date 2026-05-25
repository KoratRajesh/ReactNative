import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { StyledText } from '@components';
import styles from './styles';
import { Props } from './types';
import { colors } from '@foundation';

const BenefitTile = ({ iconUrl, text, isNonBinary }: Props) => {
  const tileBg = isNonBinary ? '#EDF6FD1F' : colors.common.white_11;
  return (
    <View
      style={[
        styles.wrapper,
        { backgroundColor: tileBg, padding: isNonBinary ? 8 : 12 },
      ]}
    >
      <FastImage
        resizeMode="contain"
        source={{ uri: iconUrl }}
        style={{ aspectRatio: 1, width: isNonBinary ? 48 : 32 }}
      />
      <StyledText style={styles.text} variant="b2-m">
        {text}
      </StyledText>
    </View>
  );
};

export default BenefitTile;
