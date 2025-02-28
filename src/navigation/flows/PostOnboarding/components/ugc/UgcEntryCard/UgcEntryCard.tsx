import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import {
  BackWithShaftIcon,
  HighlightedText,
  IconButton,
  PlusIcon,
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

  const badgeUrl = ugcProfile?.badgeUrl ?? ''; //TODO: icon come from BE or add in FE
  // const rightSwipes = ugcProfile?.engagementMetrics.rightSwipes ?? '';
  const totalMemes = ugcProfile?.liveMemes ?? 0;
  // const type = ugcProfile?.type ?? 'UGC_NORMAL_CREATOR';

  return (
    <View style={styles.engagementView}>
      <FastImage
        resizeMode="contain"
        source={{ uri: badgeUrl }}
        style={styles.badge}
      />
      <View style={styles.infoText}>
        <View style={styles.titleRow}>
          <StyledText variant="h4">
            {isForEmpty ? 'Are you a meme lord?' : 'My memes'}
          </StyledText>
          <View style={styles.nextButton}>
            {isForEmpty ? (
              <IconButton
                icon={<PlusIcon color={colors.common.white} />}
                size="md"
              />
            ) : (
              <BackWithShaftIcon size={dimensions[4]} />
            )}
          </View>
        </View>
        <HighlightedText
          color={colors.primary.yaleBlue}
          colorVariant="b2-m"
          coloredWords={[`${totalMemes}`]}
          normalColor={colors.typography.onyx}
          variant="b2-m"
          text={
            isForEmpty
              ? `Upload the funniest memes and show off your sense of humor!`
              : `Uploaded ${totalMemes} meme to your profile`
          }
        />
      </View>
    </View>
  );
};

export default UgcEntryCard;
