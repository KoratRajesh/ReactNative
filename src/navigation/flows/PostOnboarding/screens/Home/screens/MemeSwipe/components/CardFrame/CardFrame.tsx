import { View } from 'react-native';

import { Stack } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import { Props } from './types';

const CardFrame = ({ children }: Props) => {
  return (
    <View style={styles.wrapper}>
      <Stack gap={dimensions[0.5]} style={styles.contentWrapper}>
        {children}
      </Stack>
    </View>
  );
};

export default CardFrame;
