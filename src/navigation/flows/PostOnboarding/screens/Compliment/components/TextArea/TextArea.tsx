import { Pressable, TextInput, View } from 'react-native';

import styles from './styles';

import type { Props } from './types';
import { colors, dimensions } from '@foundation';
import {
  ActiveComplimentIcon,
  InActiveComplimentIcon,
  Show,
} from '@components';
import { forwardRef } from 'react';

const TextArea = forwardRef<TextInput, Props>(
  ({ isTextEmpty = false, onPress, ...props }, ref) => {
    const { isSingleLine, numberOfLines } = props;
    return (
      <View style={styles.wrapper}>
        <TextInput
          ref={ref}
          multiline
          blurOnSubmit={false}
          numberOfLines={numberOfLines}
          style={[styles.input, isSingleLine ? { minHeight: 20 } : null]}
          textAlignVertical="top"
          // onSubmitEditing={onPress}
          {...props}
        />
        <Pressable style={styles.iconView} onPress={onPress}>
          <Show
            when={!isTextEmpty}
            fallback={
              <InActiveComplimentIcon
                color={colors.dGray}
                size={dimensions[6]}
              />
            }
          >
            <ActiveComplimentIcon color={colors.dGray} size={dimensions[6]} />
          </Show>
        </Pressable>
      </View>
    );
  }
);

export default TextArea;
