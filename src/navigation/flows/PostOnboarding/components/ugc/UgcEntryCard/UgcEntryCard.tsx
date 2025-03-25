import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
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
  const avtar = isFeaturedCreator
    ? require('@images/UGCFlow/featured-avtar.webp')
    : require('@images/UGCFlow/normal-avtar.webp');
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
        <FastImage resizeMode="contain" source={avtar} style={styles.badge} />
        <View style={[styles.infoText, isForEmpty ? {} : styles.infoMemeGap]}>
          <View style={styles.titleRow}>
            <StyledText style={styles.infoTitle} variant="h4">
              {isForEmpty
                ? isFeaturedCreator
                  ? 'Featured Creator'
                  : 'Are you a meme lord?'
                : 'My memes'}
            </StyledText>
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
