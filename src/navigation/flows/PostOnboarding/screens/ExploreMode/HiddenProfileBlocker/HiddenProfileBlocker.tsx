import {
  BaseButton,
  PlusIcon,
  ScreenFrame,
  StyledText,
  TextDivider,
  TopNavIconButton,
} from '@components';
import { Pressable, StyleSheet, View } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

import FastImage from '@d11/react-native-fast-image';
import { PostOnboardingNavigationProp } from '@navigation/flows/PostOnboarding/types';
import { useNavigation } from '@react-navigation/native';

const HiddenProfileBlocker = () => {
  const navigation = useNavigation<PostOnboardingNavigationProp>();

  const onPleaseCreateProfile = () => {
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
      <View style={styles.wrapper}>
        <FastImage
          source={require('@images/user-profile-edit-screen/complete_profile_men.webp')}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
          }}
        />
        <View style={styles.contentContainer}>
          <StyledText style={{ textAlign: 'center' }}>
            Add one photo to continue exploring
          </StyledText>
          <Pressable
            style={{
              alignSelf: 'center',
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
          <View style={styles.dividerContainer}>
            <TextDivider text="OR" variant="blue" />
          </View>

          <StyledText
            variant="h3"
            style={{
              textAlign: 'center',
            }}
          >
            Make your own profile
          </StyledText>
          <StyledText style={{ textAlign: 'center' }}>
            Complete your Profile to make your profile visible to others
          </StyledText>
          <BaseButton
            label="Create now"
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
    paddingHorizontal: dimensions[4],
    padding: 12,
    width: '100%',
  },
  dividerContainer: {
    marginVertical: dimensions[2],
    width: '100%',
  },
  wrapper: {
    alignItems: 'center',

    height: '100%',
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default HiddenProfileBlocker;
