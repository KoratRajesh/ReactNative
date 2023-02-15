import { TextInput, View } from 'react-native';
import { StyledText } from '@schmoozedating/oasis';

import styles from './styles';

import { Props } from './types';

const TextArea = ({ label, ...props }: Props) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.labelWrapper}>
        <StyledText style={styles.label} variant="b1-m">
          {label}
        </StyledText>
      </View>

      <TextInput
        multiline
        style={styles.input}
        textAlignVertical="top"
        {...props}
      />
    </View>
  );
};

export default TextArea;
