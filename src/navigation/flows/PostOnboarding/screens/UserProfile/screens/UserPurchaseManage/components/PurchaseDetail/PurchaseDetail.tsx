import { StyledText } from '@components';
import { colors } from '@foundation';
import FastImage from 'react-native-fast-image';
import { View } from 'react-native';
import styles from './styles';
import type { Props } from './types';

const PurchaseDetail = ({ source, title, value }: Props) => {
  return (
    <View style={styles.cardItem}>
      <View style={styles.cardHeader}>
        <FastImage source={source} style={styles.icon} />
        <StyledText style={styles.text} variant="b1-m">
          {title}
        </StyledText>
      </View>
      <StyledText
        style={{ color: colors.typography.vampireBlack }}
        variant="b1-m"
      >
        {value.capitalizeFirstLetter()}
      </StyledText>
    </View>
  );
};

export default PurchaseDetail;
