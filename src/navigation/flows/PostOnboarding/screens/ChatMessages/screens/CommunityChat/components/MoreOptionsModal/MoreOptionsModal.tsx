import { View, Pressable } from 'react-native';
import { Fragment } from 'react';
import { Divider, Show, StyledText } from '@components';
import { colors } from '@foundation';

import styles from './styles';
import { Props } from './types';

const MoreOptionsModal = ({ options }: Props) => {
  const renderedOptions = options.map((option, index) => {
    const isLast = index === options.length - 1;
    return (
      <Fragment key={option.title}>
        <Pressable style={styles.option} onPress={option.onPress}>
          <StyledText style={styles.text}>{option.title}</StyledText>
        </Pressable>
        <Show when={!isLast}>
          <Divider color={colors.divider.dividerWhiteDiv} />
        </Show>
      </Fragment>
    );
  });
  return <View style={styles.wrapper}>{renderedOptions}</View>;
};

export default MoreOptionsModal;
