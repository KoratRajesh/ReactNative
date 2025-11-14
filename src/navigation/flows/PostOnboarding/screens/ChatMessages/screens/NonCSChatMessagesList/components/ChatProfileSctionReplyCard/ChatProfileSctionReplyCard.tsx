import { CrossIcon, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import type { Props } from './types';
import styles from './styles';
import FastImage from '@d11/react-native-fast-image';

// const REPLY_CHAR_LIMIT: number =
//   Constants.expoConfig?.extra?.chatMessageReplyTextLimit;
export const textMap = {
  POV_MEMES: 'Memes in common',
  PHOTO_DUMP: 'Photo',
  PROMPTS: 'Prompts',
  WATCHLIST: 'Bingelist',
  ARTISTS: 'Playlist',
  UGC_MEMES: 'Life in memes',
  USER_MEME_INSIGHTS: 'Schmooze personality',
};

const ChatProfileSctionReplyCard = ({ onClear, section, mediaUrl }: Props) => {
  const title = `${textMap[section]}`;

  return (
    <View style={styles.wrapper}>
      <View style={styles.contentWrapper}>
        <View style={styles.textContentWrapper}>
          <StyledText style={styles.textMessage} variant="b2-m">
            {title}
          </StyledText>
        </View>
        <FastImage
          resizeMode="cover"
          source={{ uri: mediaUrl ?? '' }}
          style={styles.media}
        />
        {/* <Show when={!!mediaData}>
          <Show
            when={!isGif}
            fallback={
              <View style={styles.media}>
                <GiphyMediaView
                  autoPlay
                  media={{ id: gifId! }}
                  renditionType={GiphyRendition.FixedWidthSmall}
                  style={styles.gif}
                />
              </View>
            }
          >
          </Show>
        </Show> */}
      </View>
      <Pressable onPress={onClear}>
        <CrossIcon color={colors.primary.yaleBlue} size={dimensions[4]} />
      </Pressable>
    </View>
  );
};

export default ChatProfileSctionReplyCard;
