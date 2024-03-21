import { DeleteMemeModal, Show, StyledText } from '@components';
import { Pressable, StyleSheet, View } from 'react-native';
import type { Props } from './types';
import FastImage from 'react-native-fast-image';
import { styles } from './styles';
import {
  useDeleteMemeMutation,
  useModalDisclosure,
  useFetchUgcProfile,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { Blurhash } from 'react-native-blurhash';
import {
  RejectionInfo,
  DeleteFooter,
  DeleteWithPrivacyFooter,
  InfoFooter,
  InfoWithDeleteFooter,
} from './components';
import { useMemo } from 'react';

const DuplicateMemeSheet = ({
  meme,
  onPress,
  navigateToMemePreview,
  onPressPrivacySettings,
  fireAutomaticToggleMutation,
}: Props) => {
  const profilePublishState = meme?.profilePublishState;
  const memeversePublishState = meme?.memeversePublishState;
  const memeState =
    meme?.parentSection == 'profile'
      ? profilePublishState
      : memeversePublishState;
  const isRejected = memeState === 'REJECTED';

  const { closeModal, isModalOpen, openModal } = useModalDisclosure();

  const renderFooter = useMemo(() => {
    const isUploadedToBoth = meme?.publishSections.length === 2;

    const isRejectedInProfile = profilePublishState === 'REJECTED';
    const isRejectedInMemeverse = memeversePublishState === 'REJECTED';

    const isRejectedInBoth = isRejectedInProfile && isRejectedInMemeverse;

    if (isUploadedToBoth) {
      if (isRejectedInBoth) {
        return <DeleteFooter onPressDelete={openModal} />;
      } else {
        let text = '';
        const sections: number[] = [];
        if (memeversePublishState === 'REJECTED') {
          text = 'This meme will be removed from your uploads to Memeverse';
          sections.push(1);
        } else if (profilePublishState === 'REJECTED') {
          text = 'This meme will be removed from your uploads to Profile';
          sections.push(2);
        }
        return (
          <InfoFooter
            text={text}
            onPress={() => fireAutomaticToggleMutation(sections)}
          />
        );
      }
    } else {
      if (isRejectedInProfile) {
        <InfoWithDeleteFooter
          text="This meme will be removed from uploads to Profile"
          onPressDelete={openModal}
        />;
      } else if (isRejectedInMemeverse) {
        <DeleteWithPrivacyFooter
          onPressDelete={openModal}
          onPressPrivacySettings={onPressPrivacySettings}
        />;
      }
    }
    return null;
  }, [
    fireAutomaticToggleMutation,
    meme?.publishSections.length,
    memeversePublishState,
    onPressPrivacySettings,
    openModal,
    profilePublishState,
  ]);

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
      <View style={styles.infoWrapper}>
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
            <RejectionInfo rejectedReasons={meme?.rejectedReasons ?? []} />
          }
        >
          <StyledText style={styles.text}>
            This meme is already on schmooze and won’t be shown to users again!
          </StyledText>
        </Show>
      </View>
      {/* <View style={{ gap: 16 }}>
        <BaseButton label="Ok, got it" onPress={onPress} />
        <View style={{ alignSelf: 'center' }}>
          <TextButton
            colorScheme="red"
            icon={<DeleteIcon color={colors.cinnabarRed} strokeWidth={2} />}
            iconPosition="left"
            label="Delete this meme"
            onPress={openModal}
          />
        </View>
      </View> */}
      {renderFooter}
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
