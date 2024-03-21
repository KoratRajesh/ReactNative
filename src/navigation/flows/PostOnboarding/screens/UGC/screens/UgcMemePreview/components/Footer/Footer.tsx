import { Pressable, View } from 'react-native';

import * as Haptics from 'expo-haptics';
import { DeleteIcon, Divider, ShareIcon, Show, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';

import styles from './styles';
import { Props } from './types';
import { useMemeShareSheet } from '@navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/providers';
import useDeleteMemes from '../../../../utils/useDeleteMemes';
import FastImage from 'react-native-fast-image';

const Footer = ({ meme, onDeletePress }: Props) => {
  const isRejected = meme.state === 'REJECTED' || meme.state === 'DUPLICATE';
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
    showSheet({
      id: meme.ugcMemeId,
      shareUrl: meme.shareUrl,
      type: meme.mediaType,
      screen: 'ugc',
      flow: 'ugc',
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
      <Show
        when={!isRejected}
        fallback={
          <View style={styles.rejectionWrapper}>
            <FastImage
              source={require('@images/UGCFlow/Report.webp')}
              style={styles.icon}
            />
            <StyledText style={{ color: colors.red }}>
              This meme is rejected
            </StyledText>
          </View>
        }
      >
        <>
          <Divider color={colors.onyx} />
          <View style={styles.footerButtonWrapper}>
            <Show when={meme.isShareable}>
              <Pressable style={styles.footerButton} onPress={onSharePress}>
                <ShareIcon color={colors.white} size={dimensions[6]} />
                <StyledText style={{ color: colors.white }}>Share</StyledText>
              </Pressable>
            </Show>
            <Show when={meme.isShareable ? meme.isDeletable : false}>
              <View style={styles.footerDivider} />
            </Show>
            <Show when={meme.isDeletable}>
              <Pressable style={styles.footerButton} onPress={onDelete}>
                <DeleteIcon
                  color={colors.white}
                  fillColor={colors.transparent}
                  size={dimensions[6]}
                />
                <StyledText style={{ color: colors.white }}>Delete</StyledText>
              </Pressable>
            </Show>
          </View>
        </>
      </Show>
    </View>
  );
};

export default Footer;
