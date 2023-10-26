import { View, Pressable, Linking } from 'react-native';
import FastImage from 'react-native-fast-image';
import { ArrowIcon, Show, StyledText, TextButton } from '@components';
import { styles } from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';

import { useEffect, useState } from 'react';
import {
  useDeauthorizeInstagramMutation,
  useInstagramAuthMutation,
} from '@hooks';

import { InAppBrowser } from 'react-native-inappbrowser-reborn';

const InstagramSection = ({
  fromBottomSheet = false,
  onLoginSuccess,
  isInstagramLinked,
  onSelectPhoto,
}: Props) => {
  const extraStyles = {
    backgroundColor: fromBottomSheet ? colors.chillGrey1 : colors.white,
    gap: dimensions[1],
    padding: dimensions[4],
    borderRadius: dimensions[3],
  };

  const client_id = '154480950845724';

  const [authCode, setAuthCode] = useState<string | null>(null);

  const { mutateAsync } = useInstagramAuthMutation({});

  const onLogin = async () => {
    console.log('on login');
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
          console.log(response);
          if (response.type === 'success' && response.url) {
            Linking.openURL(response.url);
          }
        });
      } else Linking.openURL(url);
    } catch (error) {
      console.log(error);
      Linking.openURL(url);
    }
  };

  useEffect(() => {
    const subscription = Linking.addEventListener('url', (event) => {
      console.log(event);
      if (event.url.includes('ig_code')) {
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

  const { mutate } = useDeauthorizeInstagramMutation({});

  return (
    <Pressable
      style={extraStyles}
      onPress={() => {
        if (!isInstagramLinked) {
          // promptAsync();
          onLogin();
          // insRef.current?.show();
        } else {
          onSelectPhoto();
        }
      }}
    >
      <View style={styles.instagram}>
        <FastImage
          source={require('@images/Onboarding/Instagram.webp')}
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
          <ArrowIcon color={colors.blueTypo} />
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
              backgroundColor: colors.chillGrey2,
            }}
          />
          <View
            style={{
              alignSelf: 'center',
              justifyContent: 'center',
              width: '100%',
              flexDirection: 'row',
            }}
          >
            <TextButton
              label="Disconnect"
              onPress={() => {
                mutate({});
              }}
            />
          </View>
        </>
      </Show>
    </Pressable>
  );
};

export default InstagramSection;
