import { View } from 'react-native';

import { Divider, Show, StyledText, Switch } from '@components';
import { colors } from '@foundation';

import styles from './styles';

const options = [
  'New messages in Community',
  'Reactions on your messages',
  'Replies on your messages',
];

const MoreOptionsModal = () => {
  const renderedOptions = options.map((option, index) => {
    const isLast = index === options.length - 1;
    return (
      <View key={option}>
        <View style={styles.option}>
          <StyledText style={styles.text}>{option}</StyledText>
          <Switch
            isSelected
            onChange={(isSelected) => console.log(isSelected)}
          />
        </View>
        <Show when={!isLast}>
          <View style={styles.divider}>
            <Divider color={colors.divider.dividerBlueDiv} />
          </View>
        </Show>
      </View>
    );
  });
  return <View style={styles.wrapper}>{renderedOptions}</View>;
};

export default MoreOptionsModal;
