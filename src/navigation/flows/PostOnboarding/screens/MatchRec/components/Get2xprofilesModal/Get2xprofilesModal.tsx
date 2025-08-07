import { View, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { PrimaryButton, StyledText, UnlockIcon } from '@components';
import { colors, dimensions } from '@foundation';
import { Props } from './types';
import styles from './styles';
import { useEffect, useRef } from 'react';

const gradientColors = [
  'rgba(0, 0, 0, 0)',
  'rgba(0, 0, 0, 0.7)',
  'rgba(0, 0, 0, 1)',
] as const;

const Get2xprofilesModal = ({
  uri,
  name,
  onDismiss,
  onPressGetTwoXProfiles,
  onOpenModal,
}: Props) => {
  const title = `Oops! You are out of likes for today. Upgrade to Schmooze ${name} now`;
  const callEvent = useRef(false);

  useEffect(() => {
    if (!callEvent.current) {
      callEvent.current = true;
      onOpenModal();
    }
  }, [onOpenModal]);

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onDismiss} />
      <View>
        <FastImage
          resizeMode="contain"
          source={require('@images/match-recommendation-screen/two-x-profile.webp')}
          style={styles.twoXTag}
        />
        <View style={styles.innerWrapper}>
          <View>
            <FastImage
              resizeMode="cover"
              source={{ uri: uri }}
              style={styles.profileImage}
            />
            <View style={styles.infoView}>
              <LinearGradient colors={gradientColors} style={styles.gradient} />
              <StyledText
                style={{ color: colors.common.white, textAlign: 'center' }}
                variant="h4"
              >
                {title}
              </StyledText>
            </View>
          </View>
          <View
            style={{
              paddingHorizontal: 16,
              paddingTop: 12,
              paddingBottom: 16,
              gap: dimensions[3],
            }}
          >
            <PrimaryButton
              icon={<UnlockIcon color={colors.common.white} size={16} />}
              label="Get 2x profiles"
              size="lg"
              onPress={onPressGetTwoXProfiles}
            />
          </View>
        </View>
      </View>
    </View>
  );
};

export default Get2xprofilesModal;
