import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import {
  BackWithShaftIcon,
  HighlightedText,
  IconButton,
  PlusIcon,
  Show,
  StyledText,
} from '@components';
import { styles } from './styles';
import type { Props } from './types';
import { colors, dimensions } from '@foundation';
import { useFetchUgcProfile } from '@hooks';
const UgcEntryCard = ({ isForEmpty }: Props) => {
  const { data: ugcProfile } = useFetchUgcProfile({
    select: (data) => data.ugcUser,
  });

  const rightSwipes = ugcProfile?.engagementMetrics.rightSwipes ?? '';
  const totalMemes = ugcProfile?.liveMemes ?? 0;
  const type = ugcProfile?.type ?? 'UGC_NORMAL_CREATOR';

  console.log(totalMemes);
  const avtar =
    type === 'UGC_FEATURED_CREATOR'
      ? require('@images/UGCFlow/featured-avtar.webp')
      : require('@images/UGCFlow/normal-avtar.webp');

  // const { data: profileMemes } = useFetchMemesQuery({ publishSection: 1 });
  // const totalProfileMemes = useMemo(() => {
  //   if (!profileMemes) return 0;
  //   return profileMemes.pages[0].totalCount;
  // }, [profileMemes]);

  return (
    <View style={styles.engagementView}>
      <FastImage resizeMode="contain" source={avtar} style={styles.badge} />
      <View style={[styles.infoText, isForEmpty ? {} : styles.infoMemeGap]}>
        <View style={styles.titleRow}>
          <StyledText style={styles.infoTitle} variant="h4">
            {isForEmpty ? 'Are you a meme lord?' : 'My memes'}
          </StyledText>
          <View style={styles.nextButton}>
            {isForEmpty ? (
              <IconButton
                size="md"
                icon={
                  <PlusIcon
                    color={colors.common.white}
                    size={dimensions[3.5]}
                  />
                }
              />
            ) : (
              <BackWithShaftIcon size={dimensions[4]} />
            )}
          </View>
        </View>
        <Show
          when={totalMemes > 0}
          fallback={
            <HighlightedText
              color={colors.primary.yaleBlue}
              colorVariant="b2-m"
              coloredWords={[`${totalMemes}`]}
              normalColor={colors.typography.onyx}
              style={styles.infoSubtitle}
              variant="b2-m"
              text={
                isForEmpty
                  ? `Upload the funniest memes and show off your sense of humor!`
                  : `Uploaded ${totalMemes} meme to your profile`
              }
            />
          }
        >
          <View style={styles.metricCardView}>
            <View style={styles.metricCard}>
              <StyledText variant="h4">{totalMemes}</StyledText>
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
  );
};

export default UgcEntryCard;
