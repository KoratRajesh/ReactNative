import { View } from 'react-native';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import { useUserDetailsQuery } from '@hooks';
import { Show, StyledText } from '@components';

const FreePremiumCard = () => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });

  return (
    <View style={styles.wrapper}>
      <Show when={!!userMedia}>
        <FastImage
          resizeMode="cover"
          source={{ uri: userMedia?.[0]?.photoUrl ?? '' }}
          style={styles.avatar}
        />
      </Show>
      <View>
        <StyledText variant="b2-b">Get Free Compliments</StyledText>
        <StyledText style={styles.subText} variant="c1-m">
          Complete and Verify your profile
        </StyledText>
      </View>
    </View>
  );
};

export default FreePremiumCard;
