import { View, Pressable } from 'react-native';
import styles from './styles';
import { Props } from './types';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { ComplimentStrokeIcon, PrimaryButton, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

const gradientColors = [
  'rgba(0, 0, 0, 0)',
  'rgba(0, 0, 0, 0.7)',
  'rgba(0, 0, 0, 1)',
] as const;
const title = `You’ve got free compliment today`;
const subTitle = `Use your charm and win them over`;

const FreeComplimentModal = ({
  onPressSchmoozeAnyway,
  onPressUseFreeCompliment,
  uri,
  onDismiss,
}: Props) => {
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onDismiss} />
      <View style={styles.innerWrapper}>
        <View>
          <FastImage
            resizeMode="cover"
            source={{ uri: uri }}
            style={styles.profileImage}
          />
          <View style={styles.popularTagWrap}>
            <FastImage
              source={require('@images/user-profile/ThunderCircle.webp')}
              style={styles.compIcon}
            />
            <StyledText
              style={{ color: colors.background.tidalGreen }}
              variant="b2-m"
            >
              1 left
            </StyledText>
          </View>
          <View style={styles.infoView}>
            <LinearGradient colors={gradientColors} style={styles.gradient} />
            <StyledText
              style={{ color: colors.common.white, textAlign: 'center' }}
              variant="h2"
            >
              {title}
            </StyledText>
            <StyledText
              variant="b2"
              style={{
                color: colors.typography.tDisabled,
                textAlign: 'center',
              }}
            >
              {subTitle}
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
            icon={<ComplimentStrokeIcon />}
            label="Use free Compliment"
            size="lg"
            onPress={onPressUseFreeCompliment}
          />
          <Pressable
            style={{
              gap: dimensions[2],
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              height: dimensions[10],
            }}
            onPress={onPressSchmoozeAnyway}
          >
            <StyledText style={{ color: colors.primary.blueShadesBlue_6 }}>
              Schmooze anyway
            </StyledText>
          </Pressable>
        </View>
      </View>
    </View>
  );
};

export default FreeComplimentModal;
