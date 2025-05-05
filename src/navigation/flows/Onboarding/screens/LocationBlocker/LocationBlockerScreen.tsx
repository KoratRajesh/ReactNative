import {
  BaseButton,
  BellIcon,
  OutlinedText,
  ScreenFrame,
  StyledText,
} from '@components';
import * as Haptics from 'expo-haptics';
import { colors, dimensions } from '@foundation';
import FastImage from '@d11/react-native-fast-image';
import { useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { primitiveStorage } from '@storage';
import Toast from 'react-native-toast-message';
import { useCityInterestsMutation, useAppAssets } from '@hooks';

const LocationBlockerScreen = () => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const [isLoading, setIsLoading] = useState(false);
  const [isDisabled, setIsDisabled] = useState(false);
  let registeredInterest = primitiveStorage.getBoolean('registeredInterest');
  const { mutateAsync } = useCityInterestsMutation({});
  const { data: waitingGif } = useAppAssets({
    select: (data) => data.gifs['waiting'],
  });
  return (
    <ScreenFrame screenName="Onboarding">
      <View style={[{ flex: 1 }, wrapperStyles]}>
        <OutlinedText
          shadowVariant="lg"
          style={{ alignSelf: 'center' }}
          variant="h2-pro"
        >
          SCHMOOZE
        </OutlinedText>
        <View style={{ paddingTop: 44, alignItems: 'center', gap: 16 }}>
          <FastImage
            source={require('@images/location-permission-screen/location.webp')}
            style={{ aspectRatio: 1, height: 160 }}
          />
          <StyledText variant="h3">We’re not in your city yet</StyledText>
        </View>
        <View
          style={{
            flex: 1,
          }}
        />
        <View
          style={{
            paddingBottom: 60,
            alignItems: 'center',
            paddingHorizontal: 20,
            borderRadius: 20,
          }}
        >
          <FastImage
            source={{ uri: waitingGif }}
            style={{
              width: '100%',
              height: 220,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
            }}
          />
          <View
            style={{
              backgroundColor: colors.common.white,
              paddingVertical: 20,
              paddingHorizontal: 16,
              gap: 20,
              borderBottomLeftRadius: 20,
              borderBottomRightRadius: 20,
              width: '100%',
            }}
          >
            <StyledText style={{ textAlign: 'center' }} variant="b1-m">
              Want us to bring Schmooze to you soon? Let us notify you once we
              are!
            </StyledText>
            <BaseButton
              icon={<BellIcon />}
              isDisabled={isDisabled ? !!registeredInterest : false}
              isLoading={isLoading}
              label={registeredInterest ? 'Will notify' : "We'll let you know"}
              onPress={async () => {
                setIsLoading(true);

                // TODO: Change the on press function before pushing to release
                await mutateAsync({ hasInvitedFriends: false });
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                registeredInterest = true;
                setIsDisabled(true);
                setIsLoading(false);
                primitiveStorage.set('registeredInterest', true);
                Toast.show({
                  type: 'successToast',
                  text1: 'Nice!',
                  text2: 'We will notify you.',
                });
              }}
            />
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default LocationBlockerScreen;
