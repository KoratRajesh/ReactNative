import { Pressable, View } from 'react-native';

import * as Haptics from 'expo-haptics';
import { DeleteIcon, Divider, ShareIcon, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';

import styles from './styles';
import { Props } from './types';
import { useMemeShareSheet } from '@navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/providers';
import useDeleteMemes from '../../../../utils/useDeleteMemes';

const Footer = ({ meme, onDeletePress }: Props) => {
  const { showSheet } = useMemeShareSheet();
  const { determineTextKey } = useDeleteMemes({
    publishSection: meme.parentSection === 'memeverse' ? 2 : 1,
  });
  const onSharePress = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMemeExpanded,
      eventName: 'Share Button',
      properties: { memeId: meme.ugcMemeId, section: meme.parentSection },
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    //share url is not correct url should be same as the media we want to share
    showSheet({
      id: meme.ugcMemeId,
      shareUrl: meme.url,
      type: meme.mediaType,
      screen: 'ugc',
      flow: 'ugc',
      shareThumbnailUrl: meme.shareThumbnailUrl,
    });
  };
  const onDelete = () => {
    onDeletePress(determineTextKey(meme.publishSections));
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCMemeExpanded,
      eventName: 'Delete meme',
      properties: {
        section: meme.parentSection,
      },
    });
  };

  return (
    <View style={styles.footerWrapper}>
      <Divider color={colors.typography.onyx} />
      <View style={styles.footerButtonWrapper}>
        <Show when={meme.isShareable}>
          <Pressable style={styles.footerButton} onPress={onSharePress}>
            <ShareIcon color={colors.common.white} size={dimensions[5]} />
            <StyledText style={{ color: colors.common.white }} variant="h4">
              Share
            </StyledText>
          </Pressable>
        </Show>
        <Show when={meme.isShareable ? meme.isDeletable : false}>
          <View style={styles.footerDivider} />
        </Show>
        <Show when={meme.isDeletable}>
          <Pressable style={styles.footerButton} onPress={onDelete}>
            <DeleteIcon
              color={colors.common.white}
              fillColor={colors.common.transparent}
              size={dimensions[6]}
            />
            <StyledText style={{ color: colors.common.white }} variant="h4">
              Delete
            </StyledText>
          </Pressable>
        </Show>
      </View>
    </View>
  );
};

export default Footer;
