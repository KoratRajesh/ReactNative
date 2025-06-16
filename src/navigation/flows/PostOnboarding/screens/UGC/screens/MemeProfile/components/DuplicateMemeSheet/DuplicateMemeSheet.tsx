import {
  BaseButton,
  Chip,
  DeleteIcon,
  DeleteMemeModal,
  Show,
  StyledText,
  TextButton,
} from '@components';
import { Pressable, StyleSheet, View } from 'react-native';
import type { Props } from './types';
import FastImage from '@d11/react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';
import { styles } from './styles';
import {
  useDeleteMemeMutation,
  useModalDisclosure,
  useFetchUgcProfile,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { Blurhash } from 'react-native-blurhash';
import { colors } from '@foundation';

const DuplicateMemeSheet = ({
  meme,
  onPress,
  navigateToMemePreview,
}: Props) => {
  const memeState =
    meme?.parentSection == 'profile'
      ? meme.profilePublishState
      : meme?.memeversePublishState;
  const isRejected = memeState === 'REJECTED';

  const { closeModal, isModalOpen, openModal } = useModalDisclosure();
  const { refetch } = useFetchUgcProfile({});

  const { mutateAsync, isLoading } = useDeleteMemeMutation({
    publishSection: meme?.parentSection == 'memeverse' ? 2 : 1,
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
        memeId: meme?.ugcMemeId ?? 0,
      },
    });
    await mutateAsync({ ugc_meme_ids: [meme?.ugcMemeId ?? 0] });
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
      <Pressable
        key={meme?.ugcMemeId}
        style={styles.meme}
        onPress={navigateToMemePreview}
      >
        <Blurhash
          blurhash={meme?.contentBlurhash ?? ''}
          style={StyleSheet.absoluteFillObject}
        />
        <FastImage
          resizeMode="contain"
          source={{ uri: meme?.thumbnailUrl ?? '' }}
          style={styles.memeImage}
        />
      </Pressable>
      <Show
        when={!isRejected}
        fallback={
          <View style={styles.memeReasonView}>
            <StyledText style={styles.text} variant="b1-m">
              This meme is not in line with our community guidelines
            </StyledText>
            <View style={styles.concerns}>
              <StyledText variant="b2-m">
                Following are the concerns:
              </StyledText>
              <FlatList
                data={meme?.rejectedReasons}
                renderItem={({ item }) => (
                  <View style={styles.chipWrapper}>
                    <Chip
                      isSelected
                      colorScheme="orange"
                      icon={<View style={styles.reasonIcon} />}
                      iconPosition="left"
                      label={item}
                      size="sm"
                    />
                  </View>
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
      <View style={styles.okButton}>
        <BaseButton label="Ok, got it" onPress={onPress} />
        <View style={styles.deleteMemeButton}>
          <TextButton
            colorScheme="red"
            iconPosition="left"
            label="Delete this meme"
            icon={
              <DeleteIcon
                color={colors.semantics.cinnamonRed}
                strokeWidth={2}
              />
            }
            onPress={openModal}
          />
        </View>
      </View>
      <DeleteMemeModal
        deleteMeme={deleteMeme}
        ids={[meme?.ugcMemeId ?? 0]}
        isLoading={isLoading}
        isVisible={isModalOpen}
        textKey="memeverse"
        onClose={closeModal}
      />
    </View>
  );
};

export default DuplicateMemeSheet;
