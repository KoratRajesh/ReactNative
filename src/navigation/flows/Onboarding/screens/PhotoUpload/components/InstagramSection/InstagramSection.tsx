import { View, Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';
import { StyledText } from '@components';
import { styles } from './styles';
import { colors } from '@foundation';

import type { Props } from './types';
import InstagramLogin from 'react-native-instagram-login';
import { useRef } from 'react';
const InstagramSection = ({
  fromBottomSheet = false,
  onLoginSuccess,
}: Props) => {
  const extraStyles = {
    backgroundColor: fromBottomSheet ? colors.chillGrey1 : colors.white,
  };
  const insRef = useRef<InstagramLogin>();
  return (
    <Pressable
      style={[styles.instagram, extraStyles]}
      onPress={() => {
        insRef.current?.show();
      }}
    >
      <FastImage
        source={require('@images/Onboarding/Instagram.webp')}
        style={styles.instagramImage}
      />
      <View style={styles.instagramText}>
        <StyledText style={styles.text} variant="b2-m">
          Select photos from instagram
        </StyledText>
        <Pressable>
          <StyledText style={styles.connect} variant="b2-m">
            Connect
          </StyledText>
        </Pressable>
      </View>
      <InstagramLogin
        ref={insRef}
        appId="154480950845724"
        appSecret="e55d288ee529a4e09b8406133a7fae8a"
        redirectUrl="https://www.schmoozedating.com/auth/"
        scopes={['user_profile', 'user_media']}
        onLoginSuccess={(token) => onLoginSuccess(token)}
        // onLoginFailure={(data) => console.log(data)}
      />
    </Pressable>
  );
};

export default InstagramSection;
