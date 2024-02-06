import {
  ActiveComplimentIcon,
  InActiveComplimentIcon,
  Show,
} from '@components';
import { colors, dimensions } from '@foundation';
import { Pressable, TextInput, View } from 'react-native';

import styles from './styles';

import type { Props } from './types';

const TextArea = ({ ...props }: Props) => {
  const { isTextEmpty, onPress, showButton } = props;
  return (
    <View style={styles.wrapper}>
      {/* <View style={styles.labelWrapper}>
        <StyledText style={styles.label} variant="b1-m">
          {label}
        </StyledText>
      </View> */}

      <TextInput
        multiline
        style={styles.input}
        textAlignVertical="top"
        {...props}
      />
      <Show when={showButton}>
        <View style={styles.iconView}>
          <Pressable onPress={onPress}>
            <Show
              when={!isTextEmpty}
              fallback={
                <InActiveComplimentIcon
                  color={colors.dGray}
                  size={dimensions[6]}
                />
              }
            >
              <ActiveComplimentIcon
                color={colors.babyBlue}
                size={dimensions[6]}
              />
            </Show>
          </Pressable>
        </View>
      </Show>
    </View>
  );
};

export default TextArea;
