import { View } from 'react-native';
import { BaseButton } from '@components';
import { Props } from './types';
import styles from './styles';

const SavePromtFooter = ({ isDisabled, isLoading, onPressSend }: Props) => {
  return (
    <View style={styles.footer}>
      <View style={styles.buttonWrap}>
        <BaseButton
          isDisabled={isDisabled}
          isLoading={isLoading}
          label="Send"
          onPress={onPressSend}
        />
      </View>
    </View>
  );
};

export default SavePromtFooter;
