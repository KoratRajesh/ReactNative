import { AnalyticsManager, EventEnum } from '@managers';
import {
  BaseButton,
  ForwardIcon,
  PlusIcon,
  ScreenFrame,
  StyledText,
  TextDivider,
  TopNavIconButton,
} from '@components';
import { Dimensions, Pressable, StyleSheet, View } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

import FastImage from '@d11/react-native-fast-image';
import { PostOnboardingNavigationProp } from '@navigation/flows/PostOnboarding/types';
import { useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import { useUserDetailsQuery } from '@hooks';
const { width: screenWidth, height: screenHeight } = Dimensions.get('screen');

const HiddenProfileBlocker = () => {
  const navigation = useNavigation<PostOnboardingNavigationProp>();

  const { data } = useUserDetailsQuery();

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.HiddenProfileBlocker,
      eventName: 'Opened',
      properties: {
        onboarding_mode: data?.flowName || '',
      },
    });
  }, [data?.flowName]);
  const onPleaseCreateProfile = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.HiddenProfileBlocker,
      eventName: 'Create profile button clicked',
      properties: {
        onboarding_mode: data?.flowName || '',
      },
    });

    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: {
        addPhoto: false,
        incognitoStatus: false,
        openCompletetionModal: true,
      },
    });
  };
  const onPressAddPhoto = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.HiddenProfileBlocker,
      eventName: 'Add photo button clicked',
      properties: {
        onboarding_mode: data?.flowName || '',
      },
    });
    navigation.navigate('UserProfile', {
      screen: 'UserProfileEdit',
      params: {
        addPhoto: true,
        incognitoStatus: false,
      },
    });
  };
  return (
    <ScreenFrame>
      <FastImage
        resizeMode="cover"
        source={require('@images/user-profile-edit-screen/complete_profile_men.webp')}
        style={{
          height: screenHeight,
          position: 'absolute',
          width: screenWidth,
        }}
      />
      <View style={styles.wrapper}>
        <View style={styles.contentContainer}>
          <StyledText style={{ textAlign: 'center' }} variant="h3">
            Add one photo to continue exploring
          </StyledText>
          <Pressable
            style={{
              alignSelf: 'center',
              marginTop: 4,
            }}
            onPress={onPressAddPhoto}
          >
            <FastImage
              source={require('@images/Onboarding/UserPlaceholder.png')}
              style={{
                alignContent: 'center',
                alignItems: 'center',
                height: 135,
                width: 101,
                borderRadius: borderRadii.md,
              }}
            />
            <View
              style={{
                alignSelf: 'center',
                position: 'absolute',
                top: 61,
              }}
            >
              <TopNavIconButton
                hideBorder
                withBackground
                colorScheme="blue"
                icon={<PlusIcon color={colors.common.white} size={12} />}
                size="sm"
                onPress={onPressAddPhoto}
              />
            </View>
          </Pressable>
          <Pressable
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              alignContent: 'center',
              justifyContent: 'center',
            }}
            onPress={onPressAddPhoto}
          >
            <StyledText
              style={{
                color: colors.primary.yaleBlue,
              }}
            >
              Add a photo
            </StyledText>
            <ForwardIcon color={colors.primary.yaleBlue} size={12} />
          </Pressable>
          <View style={styles.dividerContainer}>
            <TextDivider text="OR" variant="white" />
          </View>

          <StyledText
            variant="h3"
            style={{
              textAlign: 'center',
            }}
          >
            Set up profile in your way
          </StyledText>
          <StyledText
            style={{
              textAlign: 'center',
              color: colors.typography.onyx,
              marginBottom: 12,
            }}
          >
            {`Don't miss out! Make your profile visible to others`}
          </StyledText>
          <BaseButton
            label="Set up now"
            onPress={() => {
              console.log('onPressCreateNow');
              onPleaseCreateProfile();
            }}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

const styles = StyleSheet.create({
  contentContainer: {
    alignSelf: 'center',
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    gap: 12,
    padding: 16,
    width: '100%',
  },
  dividerContainer: {
    marginVertical: dimensions[2],
    width: '100%',
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
    width: '100%',
  },
});

export default HiddenProfileBlocker;
