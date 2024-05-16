import { TextInput, View } from 'react-native';

import styles from './styles';

import type { Props } from './types';

const TextArea = ({ ...props }: Props) => {
  const { isSingleLine } = props;
  return (
    <View style={styles.wrapper}>
      <TextInput
        multiline={!isSingleLine}
        style={[styles.input, isSingleLine ? { minHeight: 20 } : null]}
        textAlignVertical="top"
        {...props}
      />
    </View>
  );
};

export default TextArea;
