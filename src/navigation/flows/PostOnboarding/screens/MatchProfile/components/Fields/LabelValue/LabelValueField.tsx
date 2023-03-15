import { View } from 'react-native';

import { StyledText } from '@components';

import styles from './styles';

import { Props } from './types';

const LabelValueField = ({ label, icon, value }: Props) => {
  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.label} variant="b1-m">
        {label}
      </StyledText>
      <View style={styles.answerWrapper}>
        {icon}
        <StyledText style={styles.answer} variant="h4">
          {value}
        </StyledText>
      </View>
    </View>
  );
};

export default LabelValueField;
