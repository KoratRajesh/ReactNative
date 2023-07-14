import { BaseButton, Chip, Show, StyledText, VideoContent } from '@components';
import { View } from 'react-native';
import type { Props } from './types';
import { Image } from 'expo-image';
import { FlatList } from 'react-native-gesture-handler';
import { styles } from './styles';
import { ResizeMode } from 'expo-av';

const DuplicateMemeSheet = ({ meme, onPress }: Props) => {
  const isRejected = meme.state === 'REJECTED';
  const isVideo = meme.type === 'video';
  return (
    <View style={styles.wrapper}>
      <Show
        fallback={<StyledText style={styles.text}>Duplicate Meme</StyledText>}
        when={isRejected}
      >
        <StyledText style={styles.text}>⚠️ Rejected Meme</StyledText>
      </Show>
      <View key={meme.ugcMemeId} style={styles.meme}>
        <Show
          when={!isVideo}
          fallback={
            <VideoContent
              isMuted={!!true}
              resizeMode={ResizeMode.COVER}
              source={{ uri: meme.url }}
              style={styles.memeImage}
            />
          }
        >
          <Image source={meme.url} style={styles.memeImage} />
        </Show>
      </View>
      <Show
        when={!isRejected}
        fallback={
          <View style={styles.memeReasonView}>
            <StyledText style={styles.text} variant="b1-m">
              This meme is not in line with our community guidelines
            </StyledText>
            <View style={styles.concerns}>
              <StyledText variant="b2-m">
                Following are the concerns with the content
              </StyledText>

              <FlatList
                data={meme.rejectedReasons}
                renderItem={({ item }) => (
                  <Chip
                    isSelected
                    colorScheme="orange"
                    icon={<View style={styles.reasonIcon} />}
                    iconPosition="left"
                    // justifyContent="flex-start"
                    label={item}
                  />
                )}
              />
            </View>
          </View>
        }
      >
        <StyledText style={styles.text}>
          This meme is already on schmooze and won’t be shown to users again!
        </StyledText>
      </Show>
      <BaseButton label="Okay, got it!" onPress={onPress} />
    </View>
  );
};

export default DuplicateMemeSheet;
