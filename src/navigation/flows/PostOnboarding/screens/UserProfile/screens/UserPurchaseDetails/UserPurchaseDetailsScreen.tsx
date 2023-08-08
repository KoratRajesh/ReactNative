import { View } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, dimensions } from '@foundation';
import {
  BackWithShaftIcon,
  Divider,
  ForwardIcon,
  ScreenFrame,
  StyledText,
  TextButton,
  TopNavIconButton,
} from '@components';
import type { Props } from './types';
import { Image } from 'expo-image';
const UserPurchaseDetailsScreen = ({ navigation }: Props) => {
  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const navigateToManageSubscriptionScreen = () => {
    navigation.navigate('UserPurchaseManage');
  };
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.titleWrapper}>
          <TopNavIconButton
            size="md"
            icon={
              <BackWithShaftIcon color={colors.blueTypo} size={dimensions[4]} />
            }
            onPress={navigateToPreviousScreen}
          />
          <StyledText variant="h2">Schmooze premium</StyledText>
        </View>
        <View style={styles.cardWrapper}>
          <View style={styles.cardHeader}>
            <Image
              source={require('@images/user-profile/PremiumCrown.webp')}
              style={styles.topIcon}
            />
            <View style={styles.headerTextView}>
              <StyledText style={styles.text} variant="h3">
                Hey Dewanshi!
              </StyledText>
              <StyledText
                style={[styles.text, { color: colors.onyxBlue }]}
                variant="b1-m"
              >
                Here are the details of your Premium subscription
              </StyledText>
            </View>
          </View>
          <Divider color={colors.babyBlue} />
          <View style={styles.cardDetails}>
            <View style={[styles.validityWrapper, styles.premiumValidity]}>
              <StyledText variant="h4">Active until:</StyledText>
              <StyledText style={{ color: colors.onyxBlue }} variant="b1-m">
                30-Aug-2023
              </StyledText>
            </View>
            <View style={styles.consumableWrapper}>
              <View style={styles.consumableCard}>
                <Image
                  source={require('@images/user-profile/SuperlikeCircle.webp')}
                  style={{ aspectRatio: 1, height: 32, alignSelf: 'center' }}
                />
                <View>
                  <StyledText
                    style={{ color: colors.vampireBlack }}
                    variant="b2-m"
                  >
                    Superlike
                  </StyledText>
                  <StyledText
                    style={{ color: colors.onyx, flexWrap: 'wrap', flex: 1 }}
                    variant="b1-m"
                  >
                    05 left this week
                  </StyledText>
                </View>
              </View>
              <View style={styles.consumableCard}>
                <Image
                  source={require('@images/user-profile/ThunderCircle.webp')}
                  style={{ aspectRatio: 1, height: 32, alignSelf: 'center' }}
                />
                <View>
                  <StyledText
                    style={{ color: colors.vampireBlack }}
                    variant="b2-m"
                  >
                    Superlike
                  </StyledText>
                  <StyledText
                    style={{ color: colors.onyx, flexWrap: 'wrap' }}
                    variant="b1-m"
                  >
                    05 left this week
                  </StyledText>
                </View>
              </View>
            </View>
            <View style={[styles.validityWrapper, styles.twoXValidity]}>
              <Image
                source={require('@images/user-profile/2xMeme.webp')}
                style={{ aspectRatio: 1, height: 32 }}
              />
              <StyledText style={{ color: colors.onyxBlue }} variant="b1-m">
                30-Aug-2023
              </StyledText>
            </View>
          </View>
          <View style={{ alignSelf: 'center' }}>
            <TextButton
              colorScheme="blue"
              icon={<ForwardIcon />}
              label="Manage subscription"
              size="md"
              onPress={() => navigateToManageSubscriptionScreen()}
            />
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default UserPurchaseDetailsScreen;
