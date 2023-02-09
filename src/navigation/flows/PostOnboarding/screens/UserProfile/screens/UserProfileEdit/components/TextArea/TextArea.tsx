import { TextInput, View } from 'react-native';

import { Stack, StyledText } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import { Props } from './types';

const TextArea = ({ label, ...props }: Props) => {
  return (
    <Stack gap={dimensions[4]} style={styles.wrapper}>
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
    </Stack>
  );
};

export default TextArea;
