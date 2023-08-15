import { View } from 'react-native';
import {
  BackWithShaftIcon,
  CircularProgress,
  StyledText,
  TopNavIconButton,
} from '@components';
import { dimensions } from '@foundation';
import styles from './styles';
import type { Props } from './types';
import { useMatchSuggestionsQuery } from '@hooks';

const Header = ({ navigateToPrevScreen }: Props) => {
  const { data: availableItems } = useMatchSuggestionsQuery({
    select: (data) => data.purchasedItemsDetails,
  });
  return (
    <View style={styles.headerWrapper}>
      <View style={styles.headerTitleWrapper}>
        <TopNavIconButton
          icon={<BackWithShaftIcon size={dimensions[4]} />}
          onPress={navigateToPrevScreen}
        />
        <StyledText variant="h2">Rizz center</StyledText>
      </View>
      <CircularProgress
        size={36}
        strokeWidth={4}
        availableItems={
          availableItems && availableItems?.itemsAvailable.compliment >= 0
            ? availableItems?.itemsAvailable.compliment
            : 0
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
