import { View, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyledText } from '@components';
import { colors } from '@foundation';
import { Props } from './types';
import styles from './styles';
import { AnalyticsManager, EventEnum } from '@managers';

const IsTheOneModal = ({ uri, onDismiss, onPressSendSupervibe }: Props) => {
  const title = `We think your vibe match deserves a special mention!`;
  const onPress = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ShortcutTagModal,
      eventName: 'CTA Clicked',
      properties: {
        tag: 'she_is_the_one',
        cta: 'superlike',
      },
    });
    onPressSendSupervibe();
  };
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onDismiss} />
      <View style={styles.innerWrapper}>
        <View style={{ height: 188, alignItems: 'center', overflow: 'hidden' }}>
          <LinearGradient
            colors={['#03253A', '#093B5D']}
            style={styles.gradient}
          />
          <FastImage
            resizeMode="contain"
            source={require('@images/shortcut/is_the_one.webp')}
            style={styles.isTheOne}
          />
          <FastImage
            resizeMode="cover"
            source={{ uri: uri }}
            style={styles.profileImage}
          />
        </View>
        <View style={styles.infoView}>
          <StyledText
            variant="b-ultra"
            style={{
              color: colors.typography.vampireBlack,
              textAlign: 'center',
            }}
          >
            {title}
          </StyledText>
          <Pressable style={styles.bottomButton} onPress={onPress}>
            <FastImage
              resizeMode="contain"
              source={require('@images/match-recommendation-screen/supervibe-outer.webp')}
              style={styles.supervibeIcon}
            />
            <StyledText style={{ color: colors.primary.yaleBlue }} variant="h4">
              {'Send Supervibe'}
            </StyledText>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export default IsTheOneModal;
