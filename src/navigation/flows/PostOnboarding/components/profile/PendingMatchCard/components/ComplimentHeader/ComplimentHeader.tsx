import { View } from 'react-native';
import {
  CircularProgress,
  CrossIcon,
  StyledText,
  TopNavIconButton,
} from '@components';
import { dimensions } from '@foundation';
import styles from './styles';
import type { Props } from './types';
import { useFetchAvailableItems } from '@hooks';

const Header = ({ navigateToPrevScreen }: Props) => {
  const { data: availableItems } = useFetchAvailableItems();
  return (
    <View style={styles.headerWrapper}>
      <TopNavIconButton
        icon={<CrossIcon size={dimensions[5]} />}
        onPress={navigateToPrevScreen}
      />
      <StyledText variant="h2">Add compliment</StyledText>
      <CircularProgress
        size={36}
        strokeWidth={4}
        availableItems={
          availableItems && availableItems?.itemsAvailable.compliment >= 0
            ? availableItems?.itemsAvailable.compliment.toString()
            : '0'
        }
        percentage={
          availableItems && availableItems.itemsAvailable.compliment >= 0
            ? (availableItems.itemsAvailable.compliment /
                availableItems.itemsAllocated.compliment) *
              100
            : 0
        }
      />
    </View>
  );
};

export default Header;
