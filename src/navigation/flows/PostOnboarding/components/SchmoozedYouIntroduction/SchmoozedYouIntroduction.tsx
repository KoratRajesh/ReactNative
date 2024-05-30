import { StyledText } from '@components';
import { dimensions } from '@foundation';
import { useSchmoozedYouMatches } from '@hooks';
import { getAge } from '@utils';
import FastImage from 'react-native-fast-image';
import AnimatedLottieView from 'lottie-react-native';
import { Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HeartIcon } from '../../screens/Home/components';
import { useMemo } from 'react';
import styles from './styles';

const SchmoozedYouIntroduction = ({ onPressSchmoozeTab, onClose }) => {
  const { data } = useSchmoozedYouMatches();

  const { bottom } = useSafeAreaInsets();

  const schmoozedYouMatchList = useMemo(() => {
    if (!data) return [];
    return data.pages.flatMap((page) => page.schmoozedYouMatches);
  }, [data]);

  if (!schmoozedYouMatchList || schmoozedYouMatchList.length <= 0) {
    return <View />;
  }

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <Pressable style={styles.innerWrapper} onPress={onPressSchmoozeTab}>
        <StyledText style={styles.title} variant="h3">
          See who likes you in ♥️ tab
        </StyledText>
        <FastImage
          resizeMode="contain"
          source={require('@images/interventions/bg-rim.webp')}
          style={{
            flex: 1,
            aspectRatio: 1,
            justifyContent: 'center',
          }}
        />
        <View style={styles.imageWrapper}>
          <FastImage
            source={{
              uri: schmoozedYouMatchList[0].matchSuggestion.otherUserProfile
                .userMedia[0].photoUrl,
            }}
            style={{
              aspectRatio: 1,
              borderRadius: 8,
            }}
          />
          <StyledText variant="b2-m">
            {
              schmoozedYouMatchList[0].matchSuggestion.otherUserProfile
                .firstName
            }
            ,{' '}
            {getAge(
              new Date(
                schmoozedYouMatchList[0].matchSuggestion.otherUserProfile.dob
              )
            )}
          </StyledText>
        </View>
        <View style={styles.divider} />
        <StyledText
          variant="b2-m"
          style={{
            textAlign: 'center',
          }}
        >
          Check out their profile and Schmooze them back if you like them too!
        </StyledText>
      </Pressable>
      <AnimatedLottieView
        autoPlay
        cacheComposition={false}
        source={require('@lottie/common/pulse-wave.json')}
        style={styles.lottie}
      />
      <FastImage
        source={require('@images/interventions/tooltip.webp')}
        style={styles.tooltip}
      />
      <Pressable
        style={[
          styles.heartIcon,
          {
            bottom: Math.max(
              0,
              Math.max(
                bottom,
                Platform.select({
                  android: dimensions[6],
                  ios: dimensions[8],
                  default: dimensions[6],
                })
              ) - 4
            ),
          },
        ]}
        onPress={onPressSchmoozeTab}
      >
        <HeartIcon isActive={false} />
      </Pressable>
    </View>
  );
};
export default SchmoozedYouIntroduction;
