import { View, Pressable, Linking, Modal } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { ArrowIcon, Show, StyledText, TextButton } from '@components';
import { styles } from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import {
  useDeauthorizeInstagramMutation,
  useInstagramAuthMutation,
} from '@hooks';

import { InAppBrowser } from 'react-native-inappbrowser-reborn';
import { LoaderModal } from '@navigation/flows/PostOnboarding/screens/Home/components';
import AnimatedLottieView from 'lottie-react-native';

const InstagramSection = ({
  fromBottomSheet = false,
  onLoginSuccess,
  isInstagramLinked,
  onSelectPhoto,
}: Props) => {
  const extraStyles = {
    backgroundColor: fromBottomSheet
      ? colors.monoVariants.chillGrey_1
      : colors.common.white,
    gap: dimensions[1],
    padding: dimensions[0],
    borderRadius: dimensions[3],
    borderColor: colors.divider.dividerBlueDiv,
    borderWidth: fromBottomSheet ? 0 : 1.2,
  };

  const client_id = '154480950845724';

  const [authCode, setAuthCode] = useState<string | null>(null);

  const { mutateAsync } = useInstagramAuthMutation({});

  const onLogin = async () => {
    setIsLoading(true);
    const url = `https://api.instagram.com/oauth/authorize?client_id=${client_id}&redirect_uri=https://drogon.schmooze.tech/v1/third-party/instagram/redirect&scope=user_profile,user_media&response_type=code`;
    try {
      if (await InAppBrowser.isAvailable()) {
        InAppBrowser.openAuth(
          url,
          'https://drogon.schmooze.tech/v1/third-party/instagram/redirect',
          {
            // iOS Properties
            ephemeralWebSession: false,
            // Android Properties
            showTitle: false,
            enableUrlBarHiding: true,
            enableDefaultShare: false,
            forceCloseOnRedirection: true,
          }
        ).then((response) => {
          setIsLoading(false);
          if (response.type === 'success' && response.url) {
            Linking.openURL(response.url);
          }
        });
      } else Linking.openURL(url);
    } catch (error) {
      Linking.openURL(url);
    }
  };

  useEffect(() => {
    const subscription = Linking.addEventListener('url', (event) => {
      if (event.url.includes('ig_code')) {
        setIsLoading(false);
        const code = event.url.split('=')[1];
        setAuthCode(code);
        InAppBrowser.close();
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    const sendAuthCode = async (authCode) => {
      const token = await mutateAsync({ authCode });
      if (token) {
        onLoginSuccess();
      }
    };
    if (authCode) {
      sendAuthCode(authCode);
      setAuthCode(null);
    }
  }, [authCode, mutateAsync, onLoginSuccess]);
  const loaderLottieRef = useRef<AnimatedLottieView>(null);
  const { mutateAsync: disconnectMutate } = useDeauthorizeInstagramMutation({});
  const [isLoading, setIsLoading] = useState(false);
  return (
    <Pressable
      style={extraStyles}
      onPress={() => {
        if (!isInstagramLinked) {
          // promptAsync();
          onLogin();
          // insRef.current?.show();
        } else {
          if (onSelectPhoto) {
            onSelectPhoto();
          }
        }
      }}
    >
      <View
        style={[
          styles.instagram,
          !isInstagramLinked
            ? {
                paddingBottom: dimensions[3],
              }
            : {},
        ]}
      >
        <FastImage
          source={require('@images/Onboarding/Instagram-square.webp')}
          style={styles.instagramImage}
        />
        <View style={styles.instagramText}>
          <StyledText style={styles.text} variant="b2-m">
            Select photos from instagram
          </StyledText>
          <Show when={!isInstagramLinked}>
            <Pressable>
              <StyledText style={styles.connect} variant="b2-m">
                Connect
              </StyledText>
            </Pressable>
          </Show>
        </View>
        <View style={{ flex: 1 }} />
        <Show when={isInstagramLinked}>
          <ArrowIcon color={colors.primary.yaleBlue} />
        </Show>
      </View>
      <Show when={isInstagramLinked}>
        <>
          <View
            style={{
              height: 1.2,
              alignSelf: 'center',
              justifyContent: 'center',
              width: '100%',
              marginTop: dimensions[2],

              backgroundColor: colors.monoVariants.chillGrey_2,
            }}
          />
          <View
            style={{
              alignSelf: 'center',
              justifyContent: 'center',
              width: '100%',
              flexDirection: 'row',
              marginTop: dimensions[1],
              marginBottom: dimensions[3],
              paddingHorizontal: dimensions[4],
            }}
          >
            <TextButton
              label="    Disconnect     "
              onPress={async () => {
                setIsLoading(true);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                await disconnectMutate({});
                setIsLoading(false);
              }}
            />
          </View>
        </>
      </Show>
      <Modal
        statusBarTranslucent
        transparent
        animationType="fade"
        visible={isLoading}
        onShow={() => loaderLottieRef.current?.play()}
      >
        <LoaderModal ref={loaderLottieRef} />
      </Modal>
    </Pressable>
  );
};

export default InstagramSection;
