import { View } from 'react-native';
import styles from './styles';
import { useUserDetailsQuery } from '@hooks';
import { ArrowIcon, Show, StyledText } from '@components';
import { HeaderProfileButton } from '@navigation/flows/PostOnboarding/screens/Home/components';
import { colors } from '@foundation';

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
        <StyledText>Complete your profile 💯</StyledText>
      </View>
      <View>
        <ArrowIcon color={colors._newColors.primary.yaleBlue} />
      </View>
    </View>
  );
};

export default FreePremiumCard;
