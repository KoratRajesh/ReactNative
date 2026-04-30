import { StyleSheet, View, Pressable } from 'react-native';
import { memo } from 'react';
import { CrossIcon, RightIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { Profile } from '@api/v3/matches/types';
import { MemeInsight } from '@api/v2/meme-insights/types';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';

interface Props {
  insight?: MemeInsight | null;
  profile?: Profile | null;
  onClose: () => void;
  onPressStories: () => void;
  onPressWhatsapp: () => void;
  onPressAddToProfile: () => void;
  onPressMore: () => void;
}
const DEFAULT_GRADIENT = ['#273A47', '#736E64'];

const MatchMakerShareContent = ({
  insight,
  profile,
  onClose,
  onPressStories,
  onPressWhatsapp,
  onPressAddToProfile,
  onPressMore,
}: Props) => {
  const gradient = (insight?.gradient ?? DEFAULT_GRADIENT) as [
    string,
    string,
    ...string[]
  ];

  if (!insight) return null;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <StyledText style={styles.headerTitle} variant="h3">
          You related!
        </StyledText>
        <Pressable style={styles.closeButton} onPress={onClose}>
          <CrossIcon color={colors.common.white} size={24} />
        </Pressable>
      </View>

      <View style={styles.cardContainer}>
        <View style={[styles.shareCard, { backgroundColor: gradient[0] }]}>
          <LinearGradient colors={gradient} style={StyleSheet.absoluteFill} />
          {insight.pattern ? (
            <FastImage
              source={{ uri: insight.pattern }}
              style={styles.patternImage}
            />
          ) : null}
          <View style={styles.myTypeLabel}>
            <StyledText style={styles.myTypeText} variant="b2-m">
              MY TYPE
            </StyledText>
          </View>

          <View style={styles.cardContent}>
            <FastImage
              resizeMode="contain"
              source={{ uri: insight.graphic || '' }}
              style={styles.floatingGraphic}
            />
            <StyledText style={styles.insightText} variant="b2">
              {insight.insightText}
            </StyledText>
          </View>

          <View style={styles.cardFooter}>
            <FastImage
              source={{ uri: profile?.profilePhotoUrl || '' }}
              style={styles.profileThumb}
            />
            <View style={styles.footerTextContainer}>
              <StyledText style={styles.profileName} variant="c1-m">
                {profile?.firstName || 'User'}
              </StyledText>
              <StyledText style={styles.curatedBy} variant="c2-m">
                Curated by Riya based on your conversation
              </StyledText>
            </View>
          </View>

          <View style={styles.logoContainer}>
            <FastImage
              resizeMode="contain"
              source={require('@assets/images/meme-swipe-screen/instagram.webp')}
              style={styles.logo}
            />
          </View>
        </View>
      </View>

      <View style={styles.actionsContainer}>
        <Pressable
          style={styles.addToProfileButton}
          onPress={onPressAddToProfile}
        >
          <StyledText style={styles.addToProfileText} variant="h4">
            + Add to my profile
          </StyledText>
        </Pressable>

        <View style={styles.socialButtonsRow}>
          <Pressable style={styles.socialButton} onPress={onPressStories}>
            <LinearGradient
              colors={['#833AB4', '#FD1D1D', '#FCB045']}
              end={{ x: 1, y: 1 }}
              start={{ x: 0, y: 0 }}
              style={styles.socialIconBg}
            >
              <FastImage
                source={require('@assets/images/meme-swipe-screen/instagram.webp')}
                style={styles.socialIcon}
              />
            </LinearGradient>
            <StyledText style={styles.socialButtonText} variant="h4">
              Stories
            </StyledText>
          </Pressable>

          <Pressable
            style={[styles.socialButton, styles.whatsappButton]}
            onPress={onPressWhatsapp}
          >
            <View style={[styles.socialIconBg, styles.whatsappIconBg]}>
              <FastImage
                source={require('@assets/images/meme-swipe-screen/whatsapp.webp')}
                style={styles.socialIcon}
              />
            </View>
            <StyledText
              style={[styles.socialButtonText, styles.whatsappText]}
              variant="h4"
            >
              Whatsapp
            </StyledText>
          </Pressable>
        </View>

        <Pressable style={styles.moreButton} onPress={onPressMore}>
          <StyledText style={styles.moreText} variant="h4">
            More
          </StyledText>
          <RightIcon color={colors.typography.tDisabled} size={16} />
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  actionsContainer: {
    gap: 16,
    marginTop: 24,
    paddingHorizontal: 20,
  },
  addToProfileButton: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_1,
    borderRadius: 16,
    height: 56,
    justifyContent: 'center',
  },
  addToProfileText: {
    color: colors.primary.blueShadesBlue_9,
  },
  cardContainer: {
    alignItems: 'center',
    marginTop: 20,
    paddingHorizontal: 20,
  },
  cardContent: {
    alignItems: 'center',
    gap: 16,
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  cardFooter: {
    alignItems: 'center',
    borderTopColor: colors.common.white_8,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  closeButton: {
    padding: 8,
  },
  container: {
    backgroundColor: colors.primary.blueShadesBlue_0,
    paddingBottom: 40,
    paddingTop: 16,
  },
  curatedBy: {
    color: colors.typography.tDisabled,
    fontSize: 10,
  },
  floatingGraphic: {
    height: 80,
    width: 80,
  },
  footerTextContainer: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  headerTitle: {
    color: colors.common.white,
    flex: 1,
    textAlign: 'center',
  },
  insightText: {
    color: colors.common.white,
    lineHeight: 20,
    textAlign: 'center',
  },
  logo: {
    height: 20,
    width: 100,
  },
  logoContainer: {
    alignItems: 'flex-end',
    backgroundColor: colors.common.white,
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  moreButton: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
    justifyContent: 'center',
    marginTop: 8,
  },
  moreText: {
    color: colors.typography.tDisabled,
  },
  myTypeLabel: {
    alignSelf: 'flex-start',
    backgroundColor: colors.red,
    borderRadius: 4,
    marginLeft: 16,
    marginTop: 16,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  myTypeText: {
    color: colors.typography.tDisabled,
    fontSize: 12,
    letterSpacing: 1,
  },
  patternImage: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.2,
  },
  profileName: {
    color: colors.common.white,
  },
  profileThumb: {
    borderRadius: 20,
    height: 40,
    width: 40,
  },
  shareCard: {
    backgroundColor: colors.common.black,
    borderColor: colors.primary.blueShadesBlue_5,
    borderRadius: 16,
    borderWidth: 2,
    width: '100%',
  },
  socialButton: {
    alignItems: 'center',
    backgroundColor: colors.typography.onyxBlue,
    borderRadius: 16,
    flex: 1,
    flexDirection: 'row',
    gap: 12,
    height: 56,
    justifyContent: 'center',
  },
  socialButtonText: {
    color: colors.red,
  },
  socialButtonsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  socialIcon: {
    height: 24,
    width: 24,
  },
  socialIconBg: {
    alignItems: 'center',
    borderRadius: 12,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  whatsappButton: {
    backgroundColor: colors.greenShades.gShadesGreen_1,
  },
  whatsappIconBg: {
    backgroundColor: colors.red,
  },
  whatsappText: {
    color: colors.greenShades.gShadesGreen_9,
  },
});

export default memo(MatchMakerShareContent);
