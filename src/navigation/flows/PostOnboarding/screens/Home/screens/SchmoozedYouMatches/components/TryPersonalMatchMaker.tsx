import { ChatIcon, PhoneIcon, PrimaryButton, StyledText } from '@components';
import { GTMaruFont, colors, dimensions } from '@foundation';
import { StyleSheet, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { memo } from 'react';

const TryPersonalMatchMaker = ({
  isShowIdealMatch,
  isShowAboutMe,
  onCallPress,
  onChatPress,
  matchmakerTextVariant,
}: {
  isShowIdealMatch: boolean;
  isShowAboutMe: boolean;
  onCallPress: () => void;
  onChatPress: () => void;
  matchmakerTextVariant: string;
}) => {
  if (!isShowAboutMe && !isShowIdealMatch) {
    return null;
  }

  const button1Title = 'Chat';
  const button2Title = matchmakerTextVariant === 'B' ? 'Call her' : 'Talk';

  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.title}>See curated profiles</StyledText>
      <View style={styles.contentWrap}>
        <LinearGradient
          colors={['#02090D', '#071C2C', '#082235']}
          locations={[0, 0.6, 1]}
          style={StyleSheet.absoluteFillObject}
        />
        <FastImage
          source={require('@images/common/voice-input-bg.webp')}
          style={styles.bgImage}
        />
        <FastImage
          resizeMode="contain"
          source={require('@images/common/bot-riya.webp')}
          style={styles.botRiya}
        />
        <StyledText style={styles.introTileText}>
          {`Talk to Riya, she'll help you find your ideal match`}
        </StyledText>
        <View style={styles.buttonRow}>
          <View style={styles.buttonItem}>
            <PrimaryButton
              borderWidth={0}
              icon={<ChatIcon color={colors.primary.yaleBlue} size={16} />}
              label={button1Title}
              size="md"
              style={{ gap: 6 }}
              variant="white"
              onPress={onChatPress}
            />
          </View>
          <View style={styles.buttonItem}>
            <PrimaryButton
              borderWidth={0}
              icon={<PhoneIcon />}
              label={button2Title}
              size="md"
              style={{ gap: 6 }}
              variant="aquaGreen"
              onPress={onCallPress}
            />
          </View>
        </View>
      </View>
    </View>
  );
};

export default memo(TryPersonalMatchMaker);

const styles = StyleSheet.create({
  bgImage: {
    bottom: 0,
    left: 0,
    opacity: 0.5,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  botRiya: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: 152,
  },
  buttonItem: { flex: 1 },
  buttonRow: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
  contentWrap: {
    alignItems: 'center',
    borderRadius: 24,
    gap: 16,
    height: 290,
    justifyContent: 'center',
    overflow: 'hidden',
    padding: dimensions[4],
  },
  introTileText: {
    color: colors.common.white,
    textAlign: 'center',
  },
  title: {
    color: colors.typography.vampireBlack,
    fontFamily: GTMaruFont.ItalicBold,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  wrapper: {
    gap: dimensions[4],
    marginHorizontal: dimensions[5],
  },
});
