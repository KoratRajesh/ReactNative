import { View } from 'react-native';

import { ArrowIcon, IconButton } from '@components';
import { dimensions } from '@foundation';

import { Props } from './types';
import styles from './styles';

const Footer = ({ onPressNext }: Props) => {
  return (
    <View style={styles.wrapper}>
      <IconButton
        colorScheme="green"
        icon={<ArrowIcon size={dimensions[5]} />}
        isDisabled={false}
        size="lg"
        onPress={onPressNext}
      />
    </View>
  );
};

export default Footer;
