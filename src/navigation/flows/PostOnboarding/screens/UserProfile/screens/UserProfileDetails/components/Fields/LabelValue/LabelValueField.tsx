import { View } from 'react-native';
import { StyledText } from '@schmoozedating/oasis';

import styles from './styles';

import { Props } from './types';

const LabelValueField = ({ label, value }: Props) => {
  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.label} variant="b1-m">
        {label}
      </StyledText>
      <StyledText style={styles.value} variant="h4">
        {value}
      </StyledText>
    </View>
  );
};

export default LabelValueField;
