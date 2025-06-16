import { useCallback, useMemo } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import AnimatedLottieView from 'lottie-react-native';

import { ArrowIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { useFetchInitData } from '@hooks';

import BenefitTile from '../BenefitTile';
import styles from './styles';

const PhotoGuidelines = () => {
  const { data: profileVerificationPlaceholder } = useFetchInitData({
    select: (data) => data.profileVerificationPlaceholder,
  });
  const guidelines = useMemo(() => {
    if (!profileVerificationPlaceholder) return [];

    return profileVerificationPlaceholder.other;
  }, [profileVerificationPlaceholder]);
  const openPrivacyPolicy = async () => {
    await Linking.openURL('https://privacy-policy.schmooze.tech');
  };
  const renderItem = useCallback(({ item }) => {
    return <BenefitTile iconUrl={item.iconUrl} text={item.text} />;
  }, []);
  return (
    <View style={styles.wrapper}>
      <AnimatedLottieView
        autoPlay
        loop
        resizeMode="contain"
        source={require('@lottie/profile-verification/get-verified.json')}
        style={styles.lottie}
      />
      <StyledText style={styles.header} variant="h2">
        Benefits of photo verification
      </StyledText>
      <FlatList
        contentContainerStyle={styles.list}
        data={guidelines}
        renderItem={renderItem}
      />
      <Pressable style={styles.textButton} onPress={openPrivacyPolicy}>
        <StyledText style={styles.text}>View Privacy policy</StyledText>
        <ArrowIcon color={colors.typography.onyx} />
      </Pressable>
    </View>
  );
};

export default PhotoGuidelines;
