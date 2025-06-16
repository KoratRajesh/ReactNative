import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import {
  BackWithShaftIcon,
  Divider,
  HighlightedText,
  IconButton,
  PlusIcon,
  Show,
  StyledText,
} from '@components';
import { styles } from './styles';
import type { Props } from './types';
import { colors, dimensions, newColors } from '@foundation';
import { useFetchMemesQuery, useFetchUgcProfile } from '@hooks';
import { useMemo } from 'react';
const UgcEntryCard = ({ isForEmpty, onPress }: Props) => {
  const { data: ugcProfile } = useFetchUgcProfile({
    select: (data) => data.ugcUser,
  });
  const rightSwipes = ugcProfile?.engagementMetrics.rightSwipes ?? '';

  const isFeaturedCreator = ugcProfile?.type === 'UGC_FEATURED_CREATOR';
  const { data: profileMemes } = useFetchMemesQuery({ publishSection: 1 });
  const { data: memeverseData } = useFetchMemesQuery({ publishSection: 2 });
  const totalMemeverseMemes = useMemo(() => {
    if (!memeverseData) return 0;
    return memeverseData.pages[0].totalCount;
  }, [memeverseData]);
  const totalProfileMemes = useMemo(() => {
    if (!profileMemes) return 0;
    return profileMemes.pages[0].totalCount;
  }, [profileMemes]);
  const showCreateYourHandle = isFeaturedCreator && !ugcProfile?.handleName;
  const emptyInfo = isFeaturedCreator
    ? ugcProfile?.handleName
      ? `Welcome to Schmooze’s creator program! Upload your memes to get started :)`
      : 'Welcome to Schmooze’s creator program! Get started with your own exclusive creator handle :)'
    : `Upload the funniest memes and show off your sense of humor!`;
  const dataInfo = `Uploaded ${totalProfileMemes} meme to your profile`;
  const infoText = isForEmpty ? emptyInfo : dataInfo;

  return (
    <Pressable onPress={showCreateYourHandle ? null : onPress}>
      <View style={styles.engagementView}>
        <Show
          when={isFeaturedCreator}
          fallback={
            <FastImage
              resizeMode="contain"
              source={require('@images/UGCFlow/normal-avtar.webp')}
              style={styles.badge}
            />
          }
        >
          <Show
            when={!!ugcProfile?.profilePhoto}
            fallback={
              <FastImage
                resizeMode="contain"
                source={require('@images/UGCFlow/featured-avtar.webp')}
                style={styles.creatorImageFrame}
              />
            }
          >
            <View style={styles.creatorImageWrapper}>
              <FastImage
                resizeMode="contain"
                source={require('@images/UGCFlow/fc-frame.webp')}
                style={styles.creatorImageFrame}
              />
              <FastImage
                resizeMode="cover"
                source={{ uri: ugcProfile?.profilePhoto ?? '' }}
                style={styles.creatorPhoto}
              />
            </View>
          </Show>
        </Show>
        <View style={[styles.infoText, isForEmpty ? {} : styles.infoMemeGap]}>
          <View style={styles.titleRowWrap}>
            <View style={styles.titleRow}>
              <StyledText style={styles.infoTitle} variant="h4">
                {isForEmpty
                  ? isFeaturedCreator
                    ? 'Featured Creator'
                    : 'Are you a meme lord?'
                  : isFeaturedCreator
                  ? ugcProfile?.handleName
                  : 'My memes'}
              </StyledText>
              <Show when={!isForEmpty && isFeaturedCreator}>
                <FastImage
                  resizeMode="contain"
                  source={require('@images/profile-verification-screen/blue-tick.webp')}
                  style={styles.handleVerifiedIcon}
                />
              </Show>
            </View>
            <View style={styles.nextButton}>
              {isForEmpty ? (
                showCreateYourHandle ? null : (
                  <IconButton
                    size="md"
                    icon={
                      <PlusIcon
                        color={colors.common.white}
                        size={dimensions[3.5]}
                      />
                    }
                    onPress={onPress}
                  />
                )
              ) : (
                <BackWithShaftIcon size={dimensions[4]} />
              )}
            </View>
          </View>
          <Show
            when={totalMemeverseMemes > 0}
            fallback={
              <HighlightedText
                color={colors.primary.yaleBlue}
                colorVariant="b2-m"
                coloredWords={[`${totalProfileMemes}`]}
                normalColor={newColors.typography.typographyOnyxBlue}
                style={showCreateYourHandle ? {} : styles.infoSubtitle}
                text={infoText}
                variant="b2-m"
              />
            }
          >
            <Show
              when={isFeaturedCreator}
              fallback={
                <View style={styles.metricCardView}>
                  <View style={styles.metricCard}>
                    <StyledText variant="h4">{totalMemeverseMemes}</StyledText>
                    <StyledText
                      style={{ color: colors.typography.onyx }}
                      variant="c1-m"
                    >
                      Memes
                    </StyledText>
                  </View>
                  <View style={styles.metricCard}>
                    <StyledText variant="h4">{rightSwipes}</StyledText>
                    <StyledText
                      style={{ color: colors.typography.onyx }}
                      variant="c1-m"
                    >
                      Right Swipes
                    </StyledText>
                  </View>
                </View>
              }
            >
              <View style={styles.creatorInfoInside}>
                <View style={styles.metricCardViewFc}>
                  <View style={styles.metricCardFc}>
                    <StyledText style={styles.countInfo} variant="h4">
                      {totalMemeverseMemes}
                    </StyledText>
                    <StyledText style={styles.countInfoText} variant="c1-m">
                      Total memes
                    </StyledText>
                  </View>
                  <View style={styles.sepratorView} />
                  <View style={styles.metricCardFc}>
                    <StyledText style={styles.countInfo} variant="h4">
                      {rightSwipes}
                    </StyledText>
                    <StyledText style={styles.countInfoText} variant="c1-m">
                      Laughs earned
                    </StyledText>
                  </View>
                </View>
              </View>
            </Show>
          </Show>
        </View>
      </View>
      <Show when={showCreateYourHandle}>
        <>
          <Divider color={colors.divider.dividerWhiteDiv} />
          <Pressable style={styles.createYourHandleWrap} onPress={onPress}>
            <PlusIcon color={colors.primary.yaleBlue} size={16} />
            <StyledText style={styles.createYourHandle} variant="b1-m">
              Create your handle
            </StyledText>
          </Pressable>
        </>
      </Show>
    </Pressable>
  );
};

export default UgcEntryCard;
