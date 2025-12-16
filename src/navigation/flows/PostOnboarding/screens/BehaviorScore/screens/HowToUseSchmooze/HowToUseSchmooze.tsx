import {
  BackWithShaftIcon,
  OutlinedText,
  ReplayIcon,
  ScreenFrame,
  Show,
  TopNavIconButton,
  VideoContent,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useFetchInitData, useUserDetailsQuery } from '@hooks';
import { VideoPlayer } from 'expo-video';
import AnimatedLottieView from 'lottie-react-native';
import { useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { Props } from './types';
const HowToUseSchmooze = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Math.max(top, dimensions[12]),
  };

  const videoRef = useRef<VideoPlayer>(null);
  const { data: userDetails } = useUserDetailsQuery({
    select: (data) => ({
      matchWithGenders: data.matchWithGenders,
    }),
  });
  const { data: onbIntroVideo } = useFetchInitData({
    select: (data) => data.onbIntroVideo,
  });
  const [loading, setLoading] = useState(false);
  const [showReplay, setShowReplay] = useState(false);
  const videoUrl = useMemo(() => {
    const genders = userDetails?.matchWithGenders ?? [];
    if (genders.includes('Non-Binary')) return onbIntroVideo?.nonBinary;
    if (genders.includes('Female')) return onbIntroVideo?.female;
    return onbIntroVideo?.male;
  }, [userDetails?.matchWithGenders, onbIntroVideo]);

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) navigation.goBack();
  };
  const onVideoEnd = () => {
    setShowReplay(true);
  };

  const onPressReplay = () => {
    videoRef.current?.seek(0);
    setShowReplay(false);
  };

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={[styles.header, wrapperStyle]}>
          <TopNavIconButton
            icon={
              <BackWithShaftIcon
                color={colors.primary.yaleBlue}
                size={dimensions[5]}
              />
            }
            onPress={navigateToPrevScreen}
          />
          <OutlinedText shadowVariant="sm" variant="h2-pro">
            How to use schmooze
          </OutlinedText>
        </View>
        <View style={styles.videoPlayerWrap}>
          <Show when={loading}>
            <View style={styles.loaderWrapper}>
              <AnimatedLottieView
                autoPlay
                cacheComposition
                loop
                source={require('@lottie/meme-preference-results/flying-doge-circle.json')}
                style={styles.lottie}
              />
            </View>
          </Show>
          <View style={styles.videoWrap}>
            <VideoContent
              ref={videoRef}
              contentFit="contain"
              progressUpdateInterval={100}
              repeat={false}
              source={{ uri: videoUrl ?? '' }}
              onEnd={onVideoEnd}
              onLoadStart={() => setLoading(true)}
              onLoad={() => {
                setLoading(false);
                setShowReplay(false);
              }}
            />
            <Show when={showReplay}>
              <View style={styles.replayButton}>
                <TopNavIconButton
                  withBackground
                  icon={
                    <ReplayIcon color={colors.primary.yaleBlue} size={20} />
                  }
                  onPress={onPressReplay}
                />
              </View>
            </Show>
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default HowToUseSchmooze;
