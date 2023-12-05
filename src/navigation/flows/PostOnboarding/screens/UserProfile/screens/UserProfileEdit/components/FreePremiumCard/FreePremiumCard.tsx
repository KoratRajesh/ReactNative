import { View } from 'react-native';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import { useUserDetailsQuery } from '@hooks';
import { Show, StyledText } from '@components';
import { HeaderProfileButton } from '@navigation/flows/PostOnboarding/screens/Home/components';
import { dimensions } from '@foundation';

const FreePremiumCard = () => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });

  return (
    <View style={styles.wrapper}>
      <Show when={!!userMedia}>
        <HeaderProfileButton />
      </Show>
      <View
        style={{
          gap: dimensions[1],
        }}
      >
        <StyledText variant="b2-b">Get FREE Compliments</StyledText>
        <StyledText style={styles.subText} variant="c1-m">
          Complete and Verify your profile
        </StyledText>
      </View>
      <FastImage
        source={require('@images/user-profile-edit-screen/compliment-bolt.webp')}
        style={{
          position: 'absolute',
          top: 0,
          right: 0,
          height: 50,
          width: 38,
        }}
      />
    </View>
  );
};

export default FreePremiumCard;
