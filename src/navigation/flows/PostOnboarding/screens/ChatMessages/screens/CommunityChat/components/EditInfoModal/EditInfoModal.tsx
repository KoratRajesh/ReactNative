import { Dimensions, Pressable, View } from 'react-native';

import styles from './styles';
import { Props } from './types';
import { colors, dimensions } from '@foundation';
import { MenuHorizontalIcon, Tooltip } from '@components';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const tipXOffset = Dimensions.get('screen').width - 70;

const EditInfoModal = ({ onClose, onPressMenuInModal }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(dimensions[12], top) };

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.background} onPress={onClose} />
      <View style={[styles.innerWrapper, wrapperStyles]}>
        <Pressable style={styles.menu} onPress={onPressMenuInModal}>
          <View style={{ transform: [{ rotate: '90deg' }] }}>
            <MenuHorizontalIcon
              color={colors.common.white}
              size={dimensions[5]}
            />
          </View>
        </Pressable>
        <View style={{ right: -4 }}>
          <Tooltip
            colorScheme="tidalGreen"
            label="You can also edit your handle from here later"
            textVariant="b2-m"
            tipPosition="up"
            tipSize={6}
            tipXOffset={tipXOffset}
          />
        </View>
      </View>
    </View>
  );
};

export default EditInfoModal;
