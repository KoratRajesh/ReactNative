import {
  ArrowIcon,
  BaseButton,
  OutlinedText,
  ScreenFrame,
  StyledText,
  TextButton,
} from '@components';
import { colors } from '@foundation';
import { useAppAssets, useAuth } from '@hooks';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useRealm } from '@realm/react';
import Constants from 'expo-constants';
import { useEffect } from 'react';
import { Linking, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { OnboardingFlowStackParamList } from '../../types';
import { AnalyticsManager, EventEnum } from '@managers';
const TNC_URL: string = Constants.expoConfig?.extra?.termsAndConditionsUrl;

type Props = NativeStackScreenProps<
  OnboardingFlowStackParamList,
  'UnderageBlockerScreen'
>;

const UnderageBlockerScreen = ({ navigation }: Props) => {
  const realm = useRealm();
  const onPressLogoutDelete = async () => {
    deleteAccountFromServer('UNDERAGE', realm);
  };
  const { data: underageGif } = useAppAssets({
    select: (data) => data.gifs['underage-denied'],
  });

  AnalyticsManager.logEvent({
    eventType: EventEnum.OnboardingBasicDetails,
    eventName: 'Underage blocker appeared',
  });

  useEffect(() => {
    const listener = navigation.addListener('beforeRemove', (e) => {
      e.preventDefault();
    });
    return listener;
  }, [navigation]);

  const onPressTermsOfUse = async () => {
    await Linking.openURL(TNC_URL);
  };
  const deleteAccountFromServer = useAuth((auth) => auth.deleteAccount);
  return (
    <ScreenFrame>
      <View
        style={{
          flex: 1,
          alignContent: 'center',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20,
          gap: 16,
        }}
      >
        <OutlinedText>Only 18+ allowed</OutlinedText>
        <View
          style={{
            backgroundColor: colors.white,
            width: '100%',
            padding: 16,
            borderRadius: 20,
            gap: 28,
            alignContent: 'center',
            justifyContent: 'center',
          }}
        >
          <FastImage
            source={{ uri: underageGif }}
            style={{
              borderRadius: 20,
              height: 200,

              backgroundColor: colors.red,
            }}
          />
          <StyledText style={{ color: colors.onyxBlue }}>
            Schmooze is for people 18 years old and over. We hope to see you
            when you turn 18!
          </StyledText>
          <BaseButton label="Log out & Delete" onPress={onPressLogoutDelete} />
          <View
            style={{
              alignSelf: 'center',
            }}
          >
            <TextButton
              icon={<ArrowIcon />}
              label="Terms of use"
              onPress={onPressTermsOfUse}
            />
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default UnderageBlockerScreen;
