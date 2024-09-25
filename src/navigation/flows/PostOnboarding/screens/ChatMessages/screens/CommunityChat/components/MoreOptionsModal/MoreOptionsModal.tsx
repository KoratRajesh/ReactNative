import { View, Pressable } from 'react-native';

import { Divider, Show, StyledText } from '@components';
import { colors } from '@foundation';

import styles from './styles';
import { Props } from './types';

const MoreOptionsModal = ({ options }: Props) => {
  const renderedOptions = options.map((option, index) => {
    const isLast = index === options.length - 1;
    return (
      <Pressable key={option.title} onPress={option.onPress}>
        <StyledText style={styles.text}>{option.title}</StyledText>
        <Show when={!isLast}>
          <View style={styles.divider}>
            <Divider color={colors.divider.dividerBlueDiv} />
          </View>
        </Show>
      </Pressable>
    );
  });
  return <View style={styles.wrapper}>{renderedOptions}</View>;
};

export default MoreOptionsModal;
