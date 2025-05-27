import { BaseButton, StyledText } from '@components';

import { Props } from './types';
import { View } from 'react-native';
import styles from './styles';

const SavePromtFooter = ({
  infoText: title,
  isDisabled,
  isLoading,
  onSavePress,
}: Props) => {
  return (
    <View style={styles.footer}>
      <StyledText style={styles.remainingCharacters} variant="b2">
        {title}
      </StyledText>
      <View style={styles.saveButtonWrap}>
        <BaseButton
          isDisabled={isDisabled}
          isLoading={isLoading}
          label="Save"
          size="md"
          onPress={onSavePress}
        />
      </View>
    </View>
  );
};

export default SavePromtFooter;
