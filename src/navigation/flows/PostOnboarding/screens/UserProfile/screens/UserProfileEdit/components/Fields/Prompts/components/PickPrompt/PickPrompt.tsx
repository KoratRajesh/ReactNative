import { Text, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import styles from './styles';
import { Props } from './types';

const PickPrompt = ({ header }: Props) => {
  return (
    <View style={styles.emptyPromptWrapper}>
      <FastImage
        resizeMode="contain"
        source={require('@assets/images/common/add-button-icon.webp')}
        style={styles.plusIcon}
      />
      <Text style={styles.pickPromptText}>{header}</Text>
    </View>
  );
};

export default PickPrompt;
