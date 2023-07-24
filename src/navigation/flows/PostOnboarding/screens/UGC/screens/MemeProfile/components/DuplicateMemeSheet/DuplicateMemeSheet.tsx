import {
  BaseButton,
  Chip,
  DeleteMemeModal,
  Show,
  StyledText,
} from '@components';
import { View } from 'react-native';
import type { Props } from './types';
import { Image } from 'expo-image';
import { FlatList } from 'react-native-gesture-handler';
import { styles } from './styles';
import {
  useDeleteMemeMutation,
  useModalDisclosure,
  useFetchMemeOfficerData,
} from '@hooks';

const DuplicateMemeSheet = ({ meme, onPress }: Props) => {
  const isRejected = meme.state === 'REJECTED';
  const isVideo = meme.type === 'video';

  const { closeModal, isModalOpen, openModal } = useModalDisclosure();
  console.log(meme, isVideo);
  const { refetch } = useFetchMemeOfficerData({});

  const { mutateAsync, isLoading } = useDeleteMemeMutation({
    onSuccess: () => {
      onPress();
      refetch();
    },
  });
  const deleteMeme = async () => {
    await mutateAsync({ id: meme.ugcMemeId });
  };
  return (
    <View style={styles.wrapper}>
      <Show
        when={isRejected}
        fallback={
          <StyledText style={styles.text} variant="h3">
            Duplicate Meme
          </StyledText>
        }
      >
        <StyledText style={styles.text} variant="h3">
          ⚠️ Rejected Meme
        </StyledText>
      </Show>
      <View key={meme.ugcMemeId} style={styles.meme}>
        <Show
          when={!isVideo}
          fallback={
            <Image
              source={meme.url.slice(0, -4) + '.png'}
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
      <BaseButton label="Delete this meme" onPress={openModal} />
      <DeleteMemeModal
        deleteMeme={deleteMeme}
        id={meme.ugcMemeId}
        isLoading={isLoading}
        isVisible={isModalOpen}
        onClose={closeModal}
      />
    </View>
  );
};

export default DuplicateMemeSheet;

// <VideoContent
//   isMuted={!!true}
//   posterSource={{ uri: meme.url.slice(0, -4) + '.png' }}
//   resizeMode={ResizeMode.CONTAIN}
//   shouldPlay={false}
//   source={{ uri: meme.url }}
//   style={styles.memeImage}
// />
