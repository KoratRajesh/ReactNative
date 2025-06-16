import { StyledText } from '@components';
import { colors, gradients } from '@foundation';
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
    <LinearGradient colors={gradients.darkBlue} style={styles.footerCard}>
      <FastImage
        source={require('@images/common/doodle-white.webp')}
        style={styles.footerDoodle}
      />
      <View>
        <StyledText style={styles.title} variant="h-ultra">
          Swipe memes,
        </StyledText>
        <StyledText style={styles.title} variant="h-ultra">
          not people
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
      <StyledText
        variant="c1-m"
        style={{
          color: colors.primary.blueShadesBlue_7,
          marginTop: 24,
        }}
      >
        Made with sense of humor 🇮🇳
      </StyledText>
    </LinearGradient>
  );
};

export default FooterCard;
