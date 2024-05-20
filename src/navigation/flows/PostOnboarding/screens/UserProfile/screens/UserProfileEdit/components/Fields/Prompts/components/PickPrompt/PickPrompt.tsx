import { Text, View } from 'react-native';

import styles from './styles';
import { Props } from './types';
import { IconButton, PlusIcon } from '@components';
import { colors, dimensions } from '@foundation';

const PickPrompt = ({ header }: Props) => {
  return (
    <View style={styles.emptyPromptWrapper}>
      <IconButton
        size="md"
        icon={
          <PlusIcon
            color={colors._newColors.common.white}
            size={dimensions[3]}
          />
        }
      />
      <Text style={styles.pickPromptText}>{header}</Text>
    </View>
  );
};

export default PickPrompt;
