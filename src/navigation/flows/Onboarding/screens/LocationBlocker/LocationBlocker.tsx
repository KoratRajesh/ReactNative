import { Linking, Pressable, View } from 'react-native';
import styles from './styles';
import FastImage from '@d11/react-native-fast-image';
import { Divider, OutlinedText, ScreenFrame, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import { Props } from './types';
import { useAppAssets } from '@hooks';
import { useMemo } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
const LocationBlocker = ({ route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { top: Math.max(top, dimensions[14]) };

  const { data: metaLinks } = useAppAssets({ select: (data) => data.meta });
  const mediaHandlesList = useMemo(() => {
    return [
      {
        icon: require('@images/location-permission-screen/insta.webp'),
        url: metaLinks?.schmoozeSocials.instagram ?? '',
        name: 'Instagram',
      },
      {
        icon: require('@images/location-permission-screen/youtube.webp'),
        url: metaLinks?.schmoozeSocials.youtube ?? '',
        name: 'Youtube',
      },
      {
        icon: require('@images/location-permission-screen/linkedin.webp'),
        url: metaLinks?.schmoozeSocials.linkedin ?? '',
        name: 'Linkedin',
      },
      {
        icon: require('@images/location-permission-screen/x.webp'),
        url: metaLinks?.schmoozeSocials.x ?? '',
        name: 'X',
      },
    ];
  }, [metaLinks]);
  const onPressIcon = (item) => {
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.OnboardingLocationBlocker,
    //   eventName: 'Follow Social - Bottom',
    //   properties: {
    //     social_platform: item.name,
    //     currentCity: route.params.currentCity,
    //   },
    // });
    Linking.openURL(item.url);
  };
  const renderMediaList = mediaHandlesList.map((item) => {
    return (
      <Pressable
        key={item.name}
        onPress={() => {
          onPressIcon(item);
        }}
      >
        <FastImage source={item.icon} style={styles.platform} />
      </Pressable>
    );
  });
  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={[styles.topTitle, wrapperStyle]}>
          <OutlinedText
            shadowVariant="lg"
            style={styles.outlinedText}
            variant="h1-pro"
          >
            SCHMOOZE
          </OutlinedText>
        </View>
        <View style={styles.innerWrapper}>
          <FastImage
            resizeMode="contain"
            source={require('@images/location-permission-screen/location-gps.webp')}
            style={styles.image}
          />
          <View style={styles.section}>
            <StyledText style={styles.text} variant="h2">
              You are in{' '}
              <StyledText
                style={{ color: colors.primary.yaleBlue }}
                variant="h2"
              >
                {route.params.currentCity}
              </StyledText>
            </StyledText>
            <StyledText style={styles.text}>{route.params.header}</StyledText>
          </View>
          <Divider color={colors.divider.dividerBlueDiv} />
          <View style={styles.section}>
            <StyledText style={styles.text} variant="b2-m">
              Follow us for the latest updates and some super funny content
            </StyledText>
            <View style={styles.platformList}>{renderMediaList}</View>
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default LocationBlocker;
