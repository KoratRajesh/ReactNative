import { View, Pressable, Linking } from 'react-native';
import FastImage from 'react-native-fast-image';
import { ArrowIcon, Show, StyledText, TextButton } from '@components';
import { styles } from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import InstagramLogin from 'react-native-instagram-login';
import { useRef } from 'react';
import {
  useDeauthorizeInstagramMutation,
  useInstagramSecretQuery,
} from '@hooks';
import { makeRedirectUri } from 'expo-auth-session';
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
  const redirect_uri = makeRedirectUri();
  // const scopes = ['user_profile', 'user_media'];
  console.log('redirect', redirect_uri);
  // const site = 'https://api.instagram.com/oauth/authorize';

  const { data } = useInstagramSecretQuery({});
  // const discovery = { authorizationEndpoint: site };
  // const [request, response, promptAsync] = useAuthRequest(
  //   {
  //     responseType: ResponseType.Code,
  //     redirectUri: redirect_uri,
  //     scopes,
  //     clientId: client_id,
  //     clientSecret: data,
  //   },

  //   discovery
  // );

  const onLogin = async () => {
    console.log('on login');
    const url = `https://api.instagram.com/oauth/authorize?client_id=${client_id}&redirect_uri=https://contented-grasshopper.static.domains/&scope=user_profile,user_media&response_type=code`;
    try {
      if (await InAppBrowser.isAvailable()) {
        InAppBrowser.open(url);
        InAppBrowser.openAuth(
          url,
          'https://contented-grasshopper.static.domains/',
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

  Linking.addEventListener('url', (event) => {
    InAppBrowser.closeAuth();
    InAppBrowser.close();
    console.log(event);
    // InAppBrowser.close();
    // Extract the access token from the URL
    // const accessToken = event.url.split('=')[1];
    // Now you can use the access token to make authenticated requests to the Instagram API
  });

  // useEffect(() => {
  //   console.log(request);
  //   if (response?.type === 'success') {
  //     const { code } = response.params;
  //     console.log('code : ', code);
  //   }
  // }, [request, response]);

  console.log('data', data);
  const { mutate } = useDeauthorizeInstagramMutation({});
  const insRef = useRef<InstagramLogin>();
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
      <InstagramLogin
        ref={insRef}
        appId="154480950845724"
        appSecret={data}
        redirectUrl="https://www.schmoozedating.com/auth/"
        scopes={['user_profile', 'user_media']}
        onLoginSuccess={(token) => onLoginSuccess(token['access_token'])}
        // onLoginFailure={(data) => console.log(data)}
      />
    </Pressable>
  );
};

export default InstagramSection;
