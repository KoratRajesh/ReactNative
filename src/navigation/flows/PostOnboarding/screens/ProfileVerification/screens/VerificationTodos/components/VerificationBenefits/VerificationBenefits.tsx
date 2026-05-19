import { useCallback, useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import AnimatedLottieView from 'lottie-react-native';
import { ArrowIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { useFetchInitData, useUserDetailsQuery } from '@hooks';
import BenefitTile from '../BenefitTile';
import styles from './styles';

const baseURL =
  'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/placeholders/profile_verification';
const PhotoGuidelines = ({
  openPrivacyPolicy,
}: {
  openPrivacyPolicy: () => void;
}) => {
  const { data } = useUserDetailsQuery();
  const isNonBinary = data?.gender === 'Non-Binary';
  const { data: profileVerificationPlaceholder } = useFetchInitData({
    select: (data) => data.profileVerificationPlaceholder,
  });
  const guidelines = useMemo(() => {
    if (!profileVerificationPlaceholder) return [];

    return profileVerificationPlaceholder.other;
  }, [profileVerificationPlaceholder]);

  const lgbtGuidelines = useMemo(() => {
    return [
      {
        iconUrl: `${baseURL}/more-likes.webp`,
        text: 'Schmoozers with verified profiles get upto 3x more likes',
      },
      {
        iconUrl: `${baseURL}/fake-profiles.webp`,
        text: 'Reduces the chances of matching with fake profiles',
      },
      {
        iconUrl: `${baseURL}/respectful.webp`,
        text: 'Creates a respectful and trustworthy environment for all ',
      },
    ];
  }, []);

  // const openPrivacyPolicy = async () => {
  //   await Linking.openURL('https://privacy-policy.schmooze.tech');
  // };
  const renderItem = useCallback(
    ({ item }) => {
      return (
        <BenefitTile
          iconUrl={item.iconUrl}
          isNonBinary={isNonBinary}
          text={item.text}
        />
      );
    },
    [isNonBinary]
  );

  return (
    <View style={styles.wrapper}>
      <AnimatedLottieView
        autoPlay
        loop
        resizeMode="contain"
        style={styles.lottie}
        source={
          isNonBinary
            ? require('@lottie/profile-verification/lgbt-verified.webp')
            : require('@lottie/profile-verification/get-verified.json')
        }
      />
      <StyledText style={styles.header} variant="h2">
        Benefits of photo verification
      </StyledText>
      <FlatList
        contentContainerStyle={styles.list}
        data={isNonBinary ? lgbtGuidelines : guidelines}
        renderItem={renderItem}
      />
      <Pressable style={styles.textButton} onPress={openPrivacyPolicy}>
        <StyledText style={styles.text} variant="b2-m">
          View Privacy policy
        </StyledText>
        <ArrowIcon color={colors.typography.onyx} />
      </Pressable>
    </View>
  );
};

export default PhotoGuidelines;
