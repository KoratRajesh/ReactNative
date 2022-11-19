import { View } from 'react-native';
import { Portal } from '@gorhom/portal';

import { WavyTopContainer } from '@components';

import styles from './styles';
import { colors } from '@foundation';

import { Props } from './types';

const BottomSheet = ({ children }: Props) => {
  return (
    <Portal hostName="BottomSheetPortalHost">
      <View style={styles.wrapper}>
        <WavyTopContainer
          backgroundColor={colors.white}
          style={styles.bottomSheet}
        >
          {children}
        </WavyTopContainer>
      </View>
    </Portal>
  );
};

export { BottomSheet };
