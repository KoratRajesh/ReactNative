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

const solidBlue = '#042337';

const TextArea = forwardRef<TextInput, Props>(
  ({ isTextEmpty = false, onPress, ...props }, ref) => {
    const { isSingleLine, numberOfLines } = props;
    return (
      <View style={styles.wrapper}>
        <TextInput
          ref={ref}
          multiline
          numberOfLines={numberOfLines}
          textAlignVertical="top"
          style={[
            styles.input,
            isSingleLine ? { minHeight: 20 } : null,
            { lineHeight: 16 },
          ]}
          {...props}
        />
        <Pressable
          disabled={isTextEmpty}
          style={styles.iconView}
          onPress={onPress}
        >
          <Show
            when={!isTextEmpty}
            fallback={
              <InActiveComplimentIcon
                color={colors._newColors.divider.dividerWhiteDiv}
                size={dimensions[6]}
              />
            }
          >
            <ActiveComplimentIcon color={solidBlue} size={dimensions[6]} />
          </Show>
        </Pressable>
      </View>
    );
  }
);

export default TextArea;
