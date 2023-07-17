import {
  BookmarkIcon,
  DeleteIcon,
  ShareIcon,
  Show,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useMemeShareSheet } from '@navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/providers';
import { View, Pressable } from 'react-native';
import { styles } from './styles';
import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const Footer = ({ meme, deleteMeme }: Props) => {
  const { showSheet } = useMemeShareSheet();
  const { id, shareUrl, type, bookmark } = meme;

  const onSharePress = () => {
    if (meme.id) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.UGCExpanded,
        eventName: 'Share Button',
        properties: { ugcMemeId: meme.id },
      }).then(() =>
        showSheet({
          id: id,
          shareUrl: shareUrl,
          type: type,
        })
      );
    }
  };

  const onDeletePress = () => {
    if (meme.id) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.UGCExpanded,
        eventName: 'Delete Button',
        properties: { ugcMemeId: meme.id },
      }).then(() => deleteMeme());
    }
  };

  return (
    <View style={styles.footer}>
      <Pressable style={styles.footerButton} onPress={onSharePress}>
        <ShareIcon color={colors.white} size={dimensions[6]} />
        <StyledText style={styles.footerText} variant="h4">
          Share
        </StyledText>
      </Pressable>
      <View style={styles.pipe} />
      <Show
        when={bookmark}
        fallback={
          <Pressable style={styles.footerButton} onPress={onDeletePress}>
            <DeleteIcon
              color={colors.white}
              fillColor={colors.transparent}
              size={dimensions[6]}
            />
            <StyledText style={styles.footerText} variant="h4">
              Delete
            </StyledText>
          </Pressable>
        }
      >
        <Pressable
          style={styles.footerButton}
          onPress={() => console.log('bookmark press')}
        >
          <BookmarkIcon color={colors.white} size={dimensions[6]} />
          <StyledText style={styles.footerText} variant="h4">
            Bookmark
          </StyledText>
        </Pressable>
      </Show>
    </View>
  );
};

export default Footer;
