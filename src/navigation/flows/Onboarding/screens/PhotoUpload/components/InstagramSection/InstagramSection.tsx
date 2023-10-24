import { View, Pressable } from 'react-native';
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
  const { data } = useInstagramSecretQuery({});
  console.log('data', data);
  const { mutate } = useDeauthorizeInstagramMutation({});
  const insRef = useRef<InstagramLogin>();
  return (
    <Pressable
      style={extraStyles}
      onPress={() => {
        if (!isInstagramLinked) {
          insRef.current?.show();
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
