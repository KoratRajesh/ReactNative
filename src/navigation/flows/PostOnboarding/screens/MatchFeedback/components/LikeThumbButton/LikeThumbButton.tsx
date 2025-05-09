import * as Haptics from 'expo-haptics';
import { TopNavIconButton } from '@components';
import type { Props } from './types';
import LikeThumbIcon from './LikeThumbIcon';

const LikeThumbButton = ({ onTapLike, size = 'md' }: Props) => {
  return (
    // <View style={styles.wrapper}>
    <TopNavIconButton
      showShadow
      withBackground
      colorScheme="blue"
      icon={<LikeThumbIcon isActive size={size === 'md' ? 16 : 12} />}
      size={size}
      // showShadow={!isPhotoLiked}
      onPress={() => {
        // setShowSubmit(true);
        // if (!isPhotoLiked)
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        // setIsPhotoLiked(!isPhotoLiked);
        onTapLike();
      }}
    />
    // </View>
  );
};

export default LikeThumbButton;

// {
//   "artist_ids": [
//     0
//   ],
//   "bio_prompt_responses": [
//     {
//       "prompt": "string",
//       "response": "string",
//       "is_external": true
//     }
//   ],
//   "drinking_habit": "string",
//   "height": "string",
//   "hometown": "string",
//   "language": [
//     "string"
//   ],
//   "match_compatibility": true,
//   "movie_ids": [
//     0
//   ],
//   "other_user_id": 0,
//   "school": "string",
//   "tv_show_ids": [
//     0
//   ],
//   "ugc_memes_ids": [
//     0
//   ],
//   "user_id": 0,
//   "user_media_ids": [
//     0
//   ],
//   "user_meme_insights_ids": [
//     0
//   ],
//   "work": "string"
// }
