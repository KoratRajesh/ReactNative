import { View } from 'react-native';

import { ArrowIcon, TickIcon, IconButton } from '@components';
import { dimensions } from '@foundation';

import { Props } from './types';
import styles from './styles';

const Footer = ({ onPressNext, index }: Props) => {
  return (
    <View style={styles.wrapper}>
      <IconButton
        colorScheme="green"
        isDisabled={false}
        size="xl"
        icon={
          index == 0 ? (
            <ArrowIcon size={dimensions[6]} />
          ) : (
            <TickIcon size={dimensions[6]} />
          )
        }
        onPress={onPressNext}
      />
    </View>
  );
};

export default Footer;
