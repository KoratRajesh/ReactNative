import { StyledText } from '@components';
import { gradients } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import { LinearGradient } from 'expo-linear-gradient';
import { Linking } from 'react-native';
import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import styles from './styles';
import { useAppAssets } from '@hooks';

const FooterCard = () => {
  const { data: socials } = useAppAssets({
    select: (data) => data.meta.schmoozeSocials,
  });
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
    <View style={styles.wrapper}>
      <LinearGradient colors={gradients.extraDarkBlue} style={styles.cardBg} />
      <FastImage
        resizeMode="cover"
        source={require('@images/common/doodle-white.webp')}
        style={styles.footerDoodle}
      />
      <View>
        <StyledText style={styles.title} variant="h-ultra">
          {`Swipe memes,\nnot people`}
        </StyledText>
      </View>
      <View>
        <View style={styles.platformList}>
          {mediaHandlesList.map((item) => (
            <Pressable
              key={item.name}
              onPress={() => {
                onPressIcon(item);
              }}
            >
              <FastImage source={item.icon} style={styles.platformIcon} />
            </Pressable>
          ))}
        </View>
        <StyledText style={styles.madeWithHumor} variant="b2-m">
          Made with sense of humor 🇮🇳
        </StyledText>
      </View>
    </View>
  );
};

export default FooterCard;
