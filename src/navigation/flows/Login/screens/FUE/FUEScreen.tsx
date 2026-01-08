import {
  OutlinedText,
  PrimaryButton,
  ScreenFrame,
  StyledText,
  VideoContent,
} from '@components';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { View } from 'react-native';

import FastImage from '@d11/react-native-fast-image';
import { dimensions, gradients } from '@foundation';
import { useWelcomeApiQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useQueryClient } from '@providers';
import { useRealm } from '@realm/react';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { Adjust, AdjustAttribution } from 'react-native-adjust';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ResizeMode, VideoRef } from 'react-native-video';
import styles from './styles';
import type { Props } from './types';

const OVERLAY = [
  'rgba(0, 0, 0, 0)',
  'rgba(0, 0, 0, 0.04)',
  'rgba(0, 0, 0, 0.76)',
  'rgba(0, 0, 0, 0.92)',
];

const FUEScreen = ({ navigation }: Props) => {
  const videoRef = useRef<VideoRef>(null);
  const realm = useRealm();
  const [attribution, setAttribution] = useState<
    AdjustAttribution | undefined
  >();
  useWelcomeApiQuery({
    enabled: !!attribution,
    attribution,
  });
  const { top, bottom } = useSafeAreaInsets();
  const wrapperStyles = {
    paddingTop: Math.max(top, dimensions[20]),
  };
  const bottomMenuStyle = { paddingBottom: Math.max(bottom, dimensions[8]) };
  const onContinue = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PreLogin,
      eventName: 'Get started button',
    });
    navigation.navigate('PhoneNumber');
  };
  const client = useQueryClient();
  useEffect(() => {
    Adjust.getAttribution((attr: AdjustAttribution) => {
      setAttribution(attr);
    });
  }, []);
  const resetDatabase = async () => {
    client.removeQueries();
    realm.write(() => {
      realm.deleteAll();
    });
  };

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PreLogin,
      eventName: 'App opened',
    });
    resetDatabase();
    primitiveStorage.set(
      MetaInfoStorageKeys.SessionStartTime,
      new Date().getTime()
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onTermsPress = () => {
    navigation.navigate('WebView', {
      url: 'https://terms-of-use.schmooze.tech/',
      showBackButton: true,
    });
  };

  const onPrivacyPress = () => {
    navigation.navigate('WebView', {
      url: 'https://privacy-policy.schmooze.tech',
      showBackButton: true,
    });
  };

  return (
    <ScreenFrame colors={gradients.primaryBlack} screenName="Landing Page">
      <View style={styles.wrapper}>
        <VideoContent
          ref={videoRef}
          muted
          repeat
          paused={false}
          resizeMode={ResizeMode.COVER}
          source={require('@assets/videos/intro-vibing.mp4')}
          style={styles.videoView}
        />
        <View style={[styles.infoWrapper, wrapperStyles]}>
          <LinearGradient
            colors={OVERLAY}
            locations={[0, 0.86, 0.92, 1]}
            style={styles.linearGradient}
          />
          <View style={styles.titleWrap}>
            <OutlinedText
              outlineThickness={3}
              shadowVariant="xl"
              style={styles.outlinedText}
              variant="h-ultra"
            >
              SCHMOOZE
            </OutlinedText>
          </View>
          <View style={styles.ratingDatesInfo}>
            <View style={styles.ratingDatesView}>
              <FastImage
                resizeMode="contain"
                source={require('@assets/images/common/rating-icon.webp')}
                style={styles.infoIcon}
              />
              <StyledText
                style={styles.infoText}
                variant="b2"
              >{`4.4\nRating`}</StyledText>
            </View>
            <View style={styles.ratingDatesView}>
              <FastImage
                resizeMode="contain"
                source={require('@assets/images/common/dates-icon.webp')}
                style={styles.infoIcon}
              />
              <StyledText style={styles.infoText} variant="b2">
                {`2.4M successful\ndates`}
              </StyledText>
            </View>
          </View>
        </View>
      </View>
      <View style={[styles.footer, bottomMenuStyle]}>
        <StyledText style={styles.findYourVibe} variant="h3">
          Find your vibe
        </StyledText>
        <PrimaryButton label="Get Started" onPress={onContinue} />
        <StyledText style={styles.tncTitle} variant="b2-m">
          By clicking you accept our{' '}
          <StyledText
            style={styles.underlineText}
            variant="b2-m"
            onPress={onTermsPress}
          >
            Terms
          </StyledText>
          {` & `}
          <StyledText
            style={styles.underlineText}
            variant="b2-m"
            onPress={onPrivacyPress}
          >
            Privacy policy
          </StyledText>
        </StyledText>
      </View>
    </ScreenFrame>
  );
};

export default FUEScreen;
