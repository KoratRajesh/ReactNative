import {
  CrossIcon,
  DeleteIcon,
  PinIcon,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import styles from './styles';
import { Props } from './types';
import Constants from 'expo-constants';

const MAX_SELECTABLE_UGC_MEMES =
  Constants.expoConfig?.extra?.maxSelectableUgcMemes;

const Header = ({ navigateToPrevScreen, selectedMemes }: Props) => {
  const isDeleteDisabled =
    selectedMemes.size === 0 || selectedMemes.size > MAX_SELECTABLE_UGC_MEMES;
  const deleteIconColor = isDeleteDisabled ? colors.dividerColor : colors.red;
  return (
    <View style={styles.wrapper}>
      <View style={styles.titleWrapper}>
        <TopNavIconButton
          icon={<CrossIcon color={colors.steelBlue} size={dimensions[5]} />}
          onPress={navigateToPrevScreen}
        />
        <StyledText variant="b-ultra">Selected 1 of n</StyledText>
      </View>
      <View style={styles.iconWrapper}>
        <TopNavIconButton
          icon={<DeleteIcon color={deleteIconColor} size={dimensions[5]} />}
          isDisabled={isDeleteDisabled}
          onPress={() => console.log('open modal')}
        />
        <TopNavIconButton
          icon={<PinIcon color={colors.steelBlue} size={dimensions[5]} />}
          onPress={() => console.log('open modal')}
        />
      </View>
    </View>
  );
};

export default Header;
