import { View, Pressable } from 'react-native';
import styles from './styles';
import { Props } from './types';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ComplimentStrokeIcon,
  PrimaryButton,
  Show,
  StyledText,
  UptrendIcon,
} from '@components';
import { colors, dimensions } from '@foundation';

const gradientColors = [
  'rgba(0, 0, 0, 0)',
  'rgba(0, 0, 0, 0.7)',
  'rgba(0, 0, 0, 1)',
] as const;

const PopularProfileModal = ({
  onPressCompliment,
  onPressSupervibe,
  onPressFreeCompliment,
  uri,
  name,
  onDismiss,
  freeComplimentAvailable,
  isVerified,
}: Props) => {
  // const pronouns =
  //   gender === 'Non-Binary' ? 'them' : gender === 'Female' ? 'her' : 'him';
  const title = freeComplimentAvailable
    ? `You’ve got free compliment today`
    : `${name} is getting lot of attention`;
  const subTitle = freeComplimentAvailable
    ? `Use your charm and win them over`
    : `Stand out with a Compliment to get their attention!`;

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
            <Show
              when={isVerified}
              fallback={
                <UptrendIcon
                  color={colors.background.tidalGreen}
                  size={16}
                  strokeWidth={2}
                />
              }
            >
              <FastImage
                source={require('@images/profile-verification-screen/verified-icon.webp')}
                style={styles.supervibeIcon}
              />
            </Show>
            <StyledText
              style={{ color: colors.background.tidalGreen }}
              variant="b2-m"
            >
              {isVerified ? `Verified` : `Popular`}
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
            paddingBottom: freeComplimentAvailable ? 20 : 16,
            gap: dimensions[3],
          }}
        >
          {freeComplimentAvailable ? (
            <PrimaryButton
              icon={<ComplimentStrokeIcon />}
              label="Use free Compliment"
              size="lg"
              onPress={onPressFreeCompliment}
            />
          ) : (
            <>
              <PrimaryButton
                icon={<ComplimentStrokeIcon />}
                label="Send Compliment"
                size="lg"
                onPress={onPressCompliment}
              />
              <Pressable
                style={{
                  gap: dimensions[2],
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: dimensions[10],
                }}
                onPress={onPressSupervibe}
              >
                <FastImage
                  source={require('@images/match-recommendation-screen/supervibe.webp')}
                  style={styles.supervibeIcon}
                />
                <StyledText style={{ color: colors.primary.blueShadesBlue_6 }}>
                  Send Supervibe
                </StyledText>
              </Pressable>
            </>
          )}
        </View>
      </View>
    </View>
  );
};

export default PopularProfileModal;
