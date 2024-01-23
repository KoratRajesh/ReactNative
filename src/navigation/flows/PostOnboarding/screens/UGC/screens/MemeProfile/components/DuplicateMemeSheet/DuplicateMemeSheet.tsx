import {
  BaseButton,
  Chip,
  DeleteMemeModal,
  Show,
  StyledText,
} from '@components';
import { View } from 'react-native';
import type { Props } from './types';
import FastImage from 'react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';
import { styles } from './styles';
import {
  useDeleteMemeMutation,
  useModalDisclosure,
  useFetchUgcProfile,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';

const DuplicateMemeSheet = ({ meme, onPress }: Props) => {
  const isRejected = meme.state === 'REJECTED';
  const isVideo = meme.type === 'video';

  const { closeModal, isModalOpen, openModal } = useModalDisclosure();
  const { refetch } = useFetchUgcProfile({});

  const { mutateAsync, isLoading } = useDeleteMemeMutation({
    onSuccess: () => {
      onPress();
      refetch();
    },
  });
  const deleteMeme = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCDuplicateMeme,
      eventName: 'Delete meme',
      properties: {
        memeId: meme.ugcMemeId,
      },
    });
    await mutateAsync({ ugc_meme_ids: [meme.ugcMemeId] });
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
            <FastImage
              source={{ uri: meme.url.slice(0, -4) + '.png' }}
              style={styles.memeImage}
            />
          }
        >
          <FastImage source={{ uri: meme.url }} style={styles.memeImage} />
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
        ids={[meme.ugcMemeId]}
        isLoading={isLoading}
        isVisible={isModalOpen}
        onClose={closeModal}
      />
    </View>
  );
};

export default DuplicateMemeSheet;
