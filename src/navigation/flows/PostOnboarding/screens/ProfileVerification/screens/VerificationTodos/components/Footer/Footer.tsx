import { View } from 'react-native';

import { ArrowIcon, TickIcon, IconButton } from '@components';
import { dimensions } from '@foundation';

import { Props } from './types';
import styles from './styles';
import colorSchemes from '@components/oasis/Button/IconButton/scheme';

const Footer = ({ onPressNext, index }: Props) => {
  const colorScheme = 'green';
  return (
    <View style={styles.wrapper}>
      <IconButton
        colorScheme={colorScheme}
        isDisabled={false}
        size="xl"
        icon={
          index == 0 ? (
            <ArrowIcon
              color={colorSchemes[colorScheme].contentColor}
              size={dimensions[6]}
            />
          ) : (
            <TickIcon
              color={colorSchemes[colorScheme].contentColor}
              size={dimensions[6]}
            />
          )
        }
        onPress={onPressNext}
      />
    </View>
  );
};

export default Footer;
