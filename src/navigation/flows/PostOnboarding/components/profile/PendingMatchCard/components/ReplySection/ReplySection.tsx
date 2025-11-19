import { Pressable, View, ViewStyle } from 'react-native';
import { colors } from '@foundation';
import { SendIcon, StyledText } from '@components';
import type { Props } from './types';
import styles from './styles';
import { useContext } from 'react';
import { ReplyOnSectionContext } from '../CardContent/CardContent';

export const textMap = {
  POV_MEMES: 'memes',
  PHOTO_DUMP: 'photo',
  PROMPTS: 'prompt',
  WATCHLIST: 'bingelist',
  ARTISTS: 'playlist',
  UGC_MEMES: 'memes',
  USER_MEME_INSIGHTS: 'personality',
};

const ReplySection = ({
  section,
  borderRadius,
  meta,
  bgColor,
  onPress,
}: Props) => {
  const handleReplyPress = useContext(ReplyOnSectionContext);
  const onPressCompliment = () => {
    if (onPress) onPress();
    if (meta) handleReplyPress(meta);
  };

  const wrapeprStyles: ViewStyle = {
    backgroundColor: bgColor ?? colors.primary.blueShadesBlue_11,
    borderBottomLeftRadius: borderRadius,
    borderBottomRightRadius: borderRadius,
  };
  const title = `Reply to ${textMap[section]}`;

  return (
    <Pressable
      style={[styles.wrapper, wrapeprStyles]}
      onPress={onPressCompliment}
    >
      <View style={styles.complimentView}>
        <View style={styles.container}>
          <StyledText style={styles.complimentText}>{title}</StyledText>
        </View>
        <Pressable onPress={onPressCompliment}>
          <SendIcon
            color={colors.primary.yaleBlue}
            fillColor={colors.common.transparent}
            size={16}
            strokeWidth={2}
          />
        </Pressable>
      </View>
    </Pressable>
  );
};

export default ReplySection;
