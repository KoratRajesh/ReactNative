import { View } from 'react-native';
import styles from './styles';
import { useUserDetailsQuery } from '@hooks';
import { ArrowIcon, Show, StyledText } from '@components';
import { colors } from '@foundation';
import { HeaderProfileButton } from '@navigation/flows/PostOnboarding/screens/Home/components';

const FreePremiumCard = () => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });

  return (
    <View style={styles.wrapper}>
      <View style={styles.title}>
        <Show when={!!userMedia}>
          <HeaderProfileButton />
        </Show>
        <StyledText style={styles.titleText} variant="b2-m">
          Complete your profile so the perfect match doesn’t slip away
        </StyledText>
      </View>
      <View>
        <ArrowIcon color={colors.primary.yaleBlue} />
      </View>
    </View>
  );
};

export default FreePremiumCard;
