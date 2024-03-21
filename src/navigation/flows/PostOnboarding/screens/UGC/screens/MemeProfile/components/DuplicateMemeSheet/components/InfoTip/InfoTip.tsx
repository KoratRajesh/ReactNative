import { InfoIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { View } from 'react-native';
import styles from './styles';
import { Props } from './types';

const InfoTip = ({ text }: Props) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.icon}>
        <InfoIcon color={colors.greenShadeFive} />
      </View>
      <StyledText style={styles.text} variant="b2-m">
        {text}
      </StyledText>
    </View>
  );
};

export default InfoTip;
