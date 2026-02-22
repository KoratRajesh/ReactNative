import { CrossIcon, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import type { Props } from './types';
import styles from './styles';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';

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
  USER_INTERESTS: 'Interests',
  BIO: 'Bio',
};

const ChatProfileSctionReplyCard = ({
  onClear,
  section,
  mediaUrl,
  graphic,
  pattern,
  gradient,
}: Props) => {
  const title = `${textMap[section]}`;
  return (
    <View style={styles.wrapper}>
      <View style={styles.textContentWrapper}>
        <StyledText style={styles.textMessage} variant="b2-m">
          {title}
        </StyledText>
        {section === 'PROMPTS' || section === 'BIO' ? (
          <FastImage
            resizeMode="contain"
            source={require('@images/common/quoteBlue.webp')}
            style={styles.promptIcon}
          />
        ) : section === 'USER_MEME_INSIGHTS' ? (
          <View style={styles.specificType}>
            <LinearGradient colors={gradient} style={styles.bgWrap} />
            <FastImage
              resizeMode="contain"
              source={{ uri: pattern }}
              style={styles.bgWrap}
            />
            <FastImage
              resizeMode="contain"
              source={{ uri: graphic }}
              style={styles.insight}
            />
          </View>
        ) : (
          <FastImage
            resizeMode="cover"
            source={{ uri: mediaUrl ?? '' }}
            style={styles.media}
          />
        )}
      </View>
      <Pressable onPress={onClear}>
        <CrossIcon color={colors.primary.yaleBlue} size={dimensions[4]} />
      </Pressable>
    </View>
  );
};

export default ChatProfileSctionReplyCard;
