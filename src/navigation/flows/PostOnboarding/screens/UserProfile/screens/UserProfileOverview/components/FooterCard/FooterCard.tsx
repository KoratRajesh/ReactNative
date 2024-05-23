import { StyledText } from '@components';
import { colors } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import { LinearGradient } from 'expo-linear-gradient';
import { Linking } from 'react-native';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import { useAppAssets } from '@hooks';

const FooterCard = () => {
  const { data: socials } = useAppAssets({
    select: (data) => data.meta.schmoozeSocials,
  });

  const HEADER_GRADIENT = ['#0D476E', '#042337'];
  const mediaHandlesList = [
    {
      icon: require('@images/user-profile/insta.webp'),
      url: socials?.instagram ?? '',
      name: 'Instagram',
    },
    {
      icon: require('@images/user-profile/youtube.webp'),
      url: socials?.youtube ?? '',
      name: 'Youtube',
    },
    {
      icon: require('@images/user-profile/linkedin.webp'),
      url: socials?.linkedin ?? '',
      name: 'Linkedin',
    },
    {
      icon: require('@images/user-profile/x.webp'),
      url: socials?.x ?? '',
      name: 'X',
    },
  ];
  const onPressIcon = (item) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Follow Social - Bottom',
      properties: {
        social_platform: item.name,
      },
    });
    Linking.openURL(item.url);
  };
  return (
    <LinearGradient colors={HEADER_GRADIENT} style={styles.footerCard}>
      <FastImage
        source={require('@images/common/doodle-white.webp')}
        style={styles.footerDoodle}
      />
      <FastImage
        source={require('@images/phone-number-screen/doge.webp')}
        style={styles.doge}
      />
      <View>
        <StyledText style={styles.title} variant="h-ultra">
          Swipe memes,
        </StyledText>
        <StyledText style={styles.title} variant="h-ultra">
          not people
        </StyledText>
        <StyledText
          style={{ color: colors.silverStoneGray, marginTop: 24 }}
          variant="b1-m"
        >
          Made with sense of humor 🇮🇳
        </StyledText>
      </View>
      <View
        style={{
          flexDirection: 'row',
        }}
      >
        {mediaHandlesList.map((item) => {
          return (
            <Pressable
              key={item.name}
              onPress={() => {
                onPressIcon(item);
              }}
            >
              <FastImage
                source={item.icon}
                style={{
                  height: 40,
                  width: 40,
                  marginRight: 24,
                  marginTop: 12,
                }}
              />
            </Pressable>
          );
        })}
      </View>
    </LinearGradient>
  );
};

export default FooterCard;
