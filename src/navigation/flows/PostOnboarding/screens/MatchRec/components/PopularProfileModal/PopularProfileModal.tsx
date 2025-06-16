import { View, Image, StyleSheet, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { StyledText, UptrendIcon } from '@components';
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
    icon: require('@images/common/supervibe.webp'),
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
        <View style={styles.infoWrap}>
          <StyledText style={styles.text} variant="h3">
            {header}
          </StyledText>
          <StyledText
            style={{ color: colors.typography.onyx, textAlign: 'center' }}
            variant="b2-m"
          >
            {body}
          </StyledText>
        </View>
        <View style={styles.section}>
          <Pressable
            style={styles.leftButtonWrapper}
            onPress={() => onActionButtonPress('superlike')}
          >
            <FastImage
              source={assetMap['SUPERLIKE']['icon']}
              style={styles.flashIcon}
            />
            <StyledText style={styles.leftBtnText} variant="h4">
              {assetMap['SUPERLIKE']['label']}
            </StyledText>
          </Pressable>
          <Pressable
            style={styles.rightButtonWrapper}
            onPress={() => onActionButtonPress('compliment')}
          >
            <FastImage
              source={assetMap['COMPLIMENT']['icon']}
              style={[styles.flashIcon, { top: 2 }]}
            />
            <StyledText style={styles.rightBtnText} variant="h4">
              {assetMap['COMPLIMENT']['label']}
            </StyledText>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export default PopularProfileModal;

const ProfileImage = ({ uri }: { uri: string }) => (
  <View style={styles.imageWrap}>
    <View style={styles.popularTagWrap}>
      <UptrendIcon
        color={colors.typography.vampireBlack}
        size={16}
        strokeWidth={2}
      />
      <StyledText
        style={{ color: colors.typography.vampireBlack }}
        variant="b2-m"
      >
        Popular
      </StyledText>
    </View>
    <View style={styles.image}>
      <Image
        blurRadius={50}
        source={{ uri }}
        style={{ flex: 1, ...StyleSheet.absoluteFillObject }}
      />
      <FastImage resizeMode="contain" source={{ uri }} style={{ flex: 1 }} />
    </View>
  </View>
);
