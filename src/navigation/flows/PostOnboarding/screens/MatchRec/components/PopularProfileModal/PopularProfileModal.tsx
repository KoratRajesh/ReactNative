import { View, Image, StyleSheet, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from 'react-native-fast-image';

import { BaseButton, StyledText, UptrendIcon } from '@components';
import { colors } from '@foundation';

import styles from './styles';
import { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
const assetMap = {
  COMPLIMENT: {
    label: 'Compliment',
    icon: require('@images/common/Thunder3D.webp'),
  },
  SUPERLIKE: {
    label: 'Supervibe',
    icon: require('@images/common/YellowStar.webp'),
  },
};

const PopularProfileModal = ({
  onPressCompliment,
  onPressSupervibe,
  uri,
  onDismiss,
  userId,
  metaText: { header, body },
}: Props) => {
  const onActionButtonPress = (action: 'superlike' | 'compliment') => {
    console.log({ action });
    AnalyticsManager.logEvent({
      eventType: EventEnum.PopularProfile,
      eventName: action,
      properties: { userId },
    });

    if (action === 'superlike') {
      onPressSupervibe();
    } else {
      onPressCompliment();
    }
  };

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onDismiss} />
      <View style={styles.innerWrapper}>
        <ProfileImage uri={uri} />
        <View style={{ gap: 4 }}>
          <StyledText style={styles.text} variant="h2">
            {header}
          </StyledText>
          <StyledText
            style={{ color: colors.typography.onyx, textAlign: 'center' }}
          >
            {body}
          </StyledText>
        </View>
        <View
          style={[
            styles.section,
            { flexDirection: 'row', alignSelf: 'center' },
          ]}
        >
          <BaseButton
            label={assetMap['SUPERLIKE']['label']}
            size="md"
            variant="outline"
            icon={
              <FastImage
                source={assetMap['SUPERLIKE']['icon']}
                style={styles.flashIcon}
              />
            }
            onPress={() => onActionButtonPress('superlike')}
          />
          <BaseButton
            label={assetMap['COMPLIMENT']['label']}
            size="md"
            icon={
              <FastImage
                source={assetMap['COMPLIMENT']['icon']}
                style={styles.flashIcon}
              />
            }
            onPress={() => onActionButtonPress('compliment')}
          />
        </View>
      </View>
    </View>
  );
};

export default PopularProfileModal;

const ProfileImage = ({ uri }: { uri: string }) => (
  <View style={styles.image}>
    <View style={styles.iconWrapper}>
      <LinearGradient
        style={styles.gradient}
        colors={[
          colors.semantics.cosmicYellowYellow_2,
          colors.semantics.cosmicYellowYellow_2,
        ]}
      >
        <UptrendIcon color={colors.common.black} size={16} strokeWidth={2} />
        <StyledText style={{ color: colors.common.black }} variant="b2-m">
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
