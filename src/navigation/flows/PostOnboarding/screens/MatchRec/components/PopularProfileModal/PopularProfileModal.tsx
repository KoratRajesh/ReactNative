/*import { View, Pressable } from 'react-native';
import styles from './styles';
import { Props } from './types';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ComplimentStrokeIcon,
  PrimaryButton,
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
}: Props) => {
  const title = freeComplimentAvailable
    ? `You’ve got free compliment today`
    : `${name} is getting lot of attention`;
  const subTitle = freeComplimentAvailable
    ? `Use your charm and win them over`
    : `Stand out amongst 100s of matches`;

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
            <UptrendIcon
              color={colors.background.tidalGreen}
              size={16}
              strokeWidth={2}
            />
            <StyledText
              style={{ color: colors.background.tidalGreen }}
              variant="b2-m"
            >
              Popular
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
*/
import { View, Image, StyleSheet, Pressable } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { Show, StyledText, UptrendIcon } from '@components';
import { colors } from '@foundation';
import styles from './styles';
import { Props } from './types';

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
  onPressFreeCompliment,
  uri,
  onDismiss,
  metaText: { header, body },
  freeComplimentAvailable,
}: Props) => {
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onDismiss} />
      <View style={styles.innerWrapper}>
        <ProfileImage uri={uri} />
        <View style={styles.infoWrap}>
          <StyledText style={styles.text} variant="h3">
            {`${
              freeComplimentAvailable
                ? 'You’ve got 1 free compliment today'
                : header
            }`}
          </StyledText>
          <StyledText
            style={{ color: colors.typography.onyx, textAlign: 'center' }}
            variant="b2-m"
          >
            {`${
              freeComplimentAvailable
                ? 'Use your charm and win them over'
                : body
            }`}
          </StyledText>
        </View>
        <View style={styles.section}>
          <Show
            when={!freeComplimentAvailable}
            fallback={
              <Pressable
                style={styles.rightButtonWrapper}
                onPress={onPressFreeCompliment}
              >
                <FastImage
                  source={assetMap.COMPLIMENT.icon}
                  style={[styles.flashIcon, { top: 2 }]}
                />
                <StyledText style={styles.rightBtnText} variant="h4">
                  Use free compliment
                </StyledText>
              </Pressable>
            }
          >
            <>
              <Pressable
                style={styles.leftButtonWrapper}
                onPress={onPressSupervibe}
              >
                <FastImage
                  source={assetMap.SUPERLIKE.icon}
                  style={styles.flashIcon}
                />
                <StyledText style={styles.leftBtnText} variant="h4">
                  {assetMap.SUPERLIKE.label}
                </StyledText>
              </Pressable>
              <Pressable
                style={styles.rightButtonWrapper}
                onPress={onPressCompliment}
              >
                <FastImage
                  source={assetMap.COMPLIMENT.icon}
                  style={[styles.flashIcon, { top: 2 }]}
                />
                <StyledText style={styles.rightBtnText} variant="h4">
                  {assetMap.COMPLIMENT.label}
                </StyledText>
              </Pressable>
            </>
          </Show>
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
