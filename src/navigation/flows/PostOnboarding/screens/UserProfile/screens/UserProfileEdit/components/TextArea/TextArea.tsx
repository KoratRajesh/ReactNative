import { TextInput, View } from 'react-native';

import styles from './styles';

import type { Props } from './types';

const TextArea = ({ ...props }: Props) => {
  const { isSingleLine } = props;
  return (
    <View style={styles.wrapper}>
      {/* <View style={styles.labelWrapper}>
        <StyledText style={styles.label} variant="b1-m">
          {label}
        </StyledText>
      </View> */}

      <TextInput
        blurOnSubmit={false}
        multiline={!isSingleLine}
        style={[styles.input, isSingleLine ? { minHeight: 20 } : null]}
        textAlignVertical="top"
        {...props}
      />
    </View>
  );
};

export default TextArea;
