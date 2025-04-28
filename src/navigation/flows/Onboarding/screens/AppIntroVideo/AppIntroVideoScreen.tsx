import * as Haptics from 'expo-haptics';
import { useEffect, useRef } from 'react';
import { ScreenFrame } from '@components';
import { View } from 'react-native';
import styles from './styles';
import { useUserDetailsQuery } from '@hooks';
import { useIsFocused } from '@react-navigation/native';
import { RNVideo, RNVideoRef } from '@components';

// const AppIntroVideoScreen = ({ navigation }: Props) => {
const AppIntroVideoScreen = () => {
  // const { bottom } = useSafeAreaInsets();
  // const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[8]) };

  const isFocused = useIsFocused();
  const rnvideoRef = useRef<RNVideoRef>(null);
  const { data: userDetails } = useUserDetailsQuery({
    select: (data) => ({
      firstImage: data.userMedia[0].photoUrl,
      gender: data.gender,
    }),
  });

  const imageUrl =
    userDetails?.gender === 'Male'
      ? 'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/memes_5b07d7d7-bdb2-4b74-9160-bdb5e8442579.mp4'
      : 'https://drogon.schmooze.tech/v1/third-party/s3/schmooze-media/memes_5b07d7d7-bdb2-4b74-9160-bdb5e8442579.mp4';

  useEffect(() => {
    setTimeout(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }, 5000);
  }, []);

  // const navigateToPremissionsScreen = () => {
  //   navigation.navigate('MemeSwipeFUE');
  // };

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={styles.wrapper}>
        <RNVideo
          ref={rnvideoRef}
          muted
          pictureInPicture
          repeat
          loaderSize="small"
          paused={!isFocused}
          playInBackground={false}
          resizeMode="cover"
          source={{ uri: imageUrl }}
          videoStyles={styles.videoPlayerWrap}
        />
      </View>
    </ScreenFrame>
  );
};

export default AppIntroVideoScreen;
