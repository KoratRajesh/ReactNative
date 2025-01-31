import { View } from 'react-native';
import styles from './styles';
import { useUserDetailsQuery } from '@hooks';
import { ArrowIcon, Show, StyledText } from '@components';
import { colors } from '@foundation';
import { HeaderProfileButton } from '@navigation/flows/PostOnboarding/screens/Home/components';

const FreePremiumCard = () => {
  const { data } = useUserDetailsQuery();
  const copies = {
    Male: `Complete your profile and get more likes than ususal`,
    Female: `Complete your profile so the perfect match doesn’t slip away`,
    'Non-Binary': `Complete your profile so the perfect match doesn’t slip away`,
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.title}>
        <Show when={!!data?.userMedia}>
          <HeaderProfileButton />
        </Show>
        <StyledText style={styles.titleText} variant="b2-m">
          {copies[data?.gender ?? 'Male']}
        </StyledText>
      </View>
      <View>
        <ArrowIcon color={colors.primary.yaleBlue} />
      </View>
    </View>
  );
};

export default FreePremiumCard;
