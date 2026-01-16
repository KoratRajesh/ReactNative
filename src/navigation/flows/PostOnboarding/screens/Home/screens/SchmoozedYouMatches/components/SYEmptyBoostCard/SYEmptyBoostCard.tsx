import { PrimaryButton, ProfileBoostIcon, StyledText } from '@components';
import { Text, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useFetchAvailableItems } from '@hooks/products';
import { useUserDetailsQuery } from '@hooks/userDetails';
import styles from './styles';

const SYEmptyBoostCard = ({ onPressBoost }: { onPressBoost: () => void }) => {
  const { data: userDetails } = useUserDetailsQuery({
    select: (data) => data.userMedia[0].photoUrl,
  });
  const { data: availableItems } = useFetchAvailableItems({
    select: (data) => data.itemsAvailable.boostProfile,
  });
  const boostProfileAvailable = (availableItems ?? 0) > 0;
  return (
    <View style={styles.wrapper}>
      <Text style={styles.title}>
        Your profile visibility is low; boost it to reach more people.
      </Text>
      <View style={styles.insideWrap}>
        <LinearGradient
          colors={['#000000', '#020F12', '#021317', '#05323E']}
          locations={[0, 0.32, 0.68, 1]}
          style={styles.gradient}
        />
        <View style={styles.frameImageWrap}>
          <FastImage
            resizeMode="cover"
            source={{ uri: userDetails }}
            style={styles.profileImage}
          />
          <FastImage
            resizeMode="contain"
            source={require('@images/profile-boost/boost-upsell.webp')}
            style={styles.frameImage}
          />
        </View>
        <StyledText style={styles.bottomInfo}>
          Boost to get more Visibility → Likes → Matches
        </StyledText>
        <PrimaryButton
          icon={<ProfileBoostIcon />}
          label={boostProfileAvailable ? 'Boost now' : 'Get Boost'}
          size="lg"
          onPress={onPressBoost}
        />
      </View>
    </View>
  );
};

export default SYEmptyBoostCard;
