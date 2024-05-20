import { View, Image, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from 'react-native-fast-image';

import {
  BaseButton,
  ColoredText,
  StyledText,
  TextButton,
  UptrendIcon,
} from '@components';
import { colors } from '@foundation';

import styles from './styles';
import { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
const assetMap = {
  COMPLIMENT: {
    label: 'Send a Compliment',
    icon: require('@images/common/Thunder3D.webp'),
  },
  SUPERLIKE: {
    label: 'Send a Supervibe',
    icon: require('@images/common/YellowStar.webp'),
  },
};

const PopularProfileModal = ({
  onPressSupervibe,
  onPressSchmooze,
  uri,
  userId,
  flow,
  metaText: { header, body },
}: Props) => {
  const onActionButtonPress = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PopularProfile,
      eventName: flow,
      properties: { userId },
    });
    onPressSupervibe();
  };

  const onSchmoozePress = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PopularProfile,
      eventName: 'Schmooze',
      properties: { userId },
    });
    onPressSchmooze();
  };

  return (
    <View style={styles.innerWrapper}>
      <ProfileImage uri={uri} />
      <View style={styles.section}>
        <StyledText style={styles.text} variant="h2">
          {header}
        </StyledText>
        <View style={{ marginBottom: 8 }}>
          <ColoredText
            highLightColor={colors._newColors.primary.yaleBlue}
            highLightWords={body.match(/\d+\+/g) ?? []}
            normalColor={colors._newColors.typography.onyx}
            text={body}
            variant="b1-m"
          />
        </View>
      </View>
      <View style={[styles.section, { alignItems: 'center' }]}>
        <BaseButton
          label={assetMap[flow]['label']}
          size="md"
          icon={
            <FastImage
              source={assetMap[flow]['icon']}
              style={styles.flashIcon}
            />
          }
          onPress={onActionButtonPress}
        />
        <View style={styles.textButton}>
          <TextButton label="Send Schmooze anyway" onPress={onSchmoozePress} />
        </View>
      </View>
    </View>
  );
};

export default PopularProfileModal;

const ProfileImage = ({ uri }: { uri: string }) => (
  <View style={styles.image}>
    <View style={styles.iconWrapper}>
      <LinearGradient colors={['#459B6C', '#2B6345']} style={styles.gradient}>
        <UptrendIcon
          color={colors._newColors.common.white}
          size={16}
          strokeWidth={2}
        />
        <StyledText
          style={{ color: colors._newColors.greenShades.matchRecCard }}
          variant="b2-m"
        >
          Popular
        </StyledText>
      </LinearGradient>
    </View>
    <View style={[styles.image, { flex: 1, overflow: 'hidden' }]}>
      <Image
        blurRadius={50}
        source={{ uri }}
        style={{ flex: 1, ...StyleSheet.absoluteFillObject }}
      />
      <FastImage resizeMode="contain" source={{ uri }} style={{ flex: 1 }} />
    </View>
  </View>
);
