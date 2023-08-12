import { StyledText } from '@components';
import { colors } from '@foundation';
import { Image } from 'expo-image';
import { View } from 'react-native';
import styles from './styles';
import type { Props } from './types';
import { capitalizeFirstLetter } from '@utils';

const PurchaseDetail = ({ source, title, value }: Props) => {
  return (
    <View style={styles.cardItem}>
      <View style={styles.cardHeader}>
        <Image source={source} style={styles.icon} />
        <StyledText style={styles.text} variant="b1-m">
          {title}
        </StyledText>
      </View>
      <StyledText style={{ color: colors.vampireBlack }} variant="b1-m">
        {capitalizeFirstLetter(value)}
      </StyledText>
    </View>
  );
};

export default PurchaseDetail;
