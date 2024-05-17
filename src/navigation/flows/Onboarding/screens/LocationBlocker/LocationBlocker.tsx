import { Linking, Pressable, View } from 'react-native';
import styles from './styles';
import FastImage from 'react-native-fast-image';
import { Divider, ScreenFrame, StyledText } from '@components';
import { colors } from '@foundation';

import { Props } from './types';
const mediaHandlesList = [
  {
    icon: require('@images/user-profile/insta.webp'),
    url: 'https://www.instagram.com/schmooze.or.snooze/',
    name: 'Instagram',
  },
  {
    icon: require('@images/user-profile/youtube.webp'),
    url: 'https://www.youtube.com/@schmooze.or.snooze',
    name: 'Youtube',
  },
  {
    icon: require('@images/user-profile/linkedin.webp'),
    url: 'https://www.linkedin.com/company/schmooze-dating/',
    name: 'Linkedin',
  },
  {
    icon: require('@images/user-profile/x.webp'),
    url: 'https://twitter.com/schmoozeorsnooz',
    name: 'X',
  },
];
const LocationBlocker = ({ route }: Props) => {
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
        <View style={styles.innerWrapper}>
          <FastImage
            source={require('@images/location-permission-screen/location.webp')}
            style={styles.image}
          />
          <View style={styles.section}>
            <StyledText style={styles.text} variant="h2">
              You are in{' '}
              <StyledText
                style={{ color: colors._newColors.primary.yaleBlue }}
                variant="h2"
              >
                {route.params.currentCity}
              </StyledText>
            </StyledText>
            <StyledText style={styles.text}>{route.params.header}</StyledText>
          </View>
          <Divider color={colors._newColors.divider.dividerBlueDiv} />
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
