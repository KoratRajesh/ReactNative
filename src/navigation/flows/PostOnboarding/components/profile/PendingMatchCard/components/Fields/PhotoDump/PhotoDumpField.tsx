import { Dimensions, View } from 'react-native';
import { InteractiveCarousel, Show, StyledText } from '@components';
import { useMemo, useState } from 'react';

// import { AnalyticsManager, EventEnum } from '@managers';
import ComplimentSection from '../../ComplimentSection';
import { ProfileSectionReplyMeta } from 'types/Chat/Message/UserSentMessage';
import type { Props } from './types';
import { ReplyButtonView } from '../..';
import { dimensions } from '@foundation';
import styles from './styles';
// import { useAiProfileFeatureStatus, useUserDetailsQuery } from '@hooks';

const PhotoDumpField = ({
  data,
  ownerName,
  variant,
  onSnapToIndex,
  matchType,
  likeSectionButton,
  onPressPhoto,
  isPokeProfile,
  // onAddPhotosQuickly,
  onAddPhotos,
  otherUserName,
  showReplyButton = false,
}: Props) => {
  const modalTitle = `${ownerName}'s photo dump`;
  const imageWidth = Dimensions.get('screen').width - dimensions[10];
  const photos = data.map((pic) => ({
    uri: pic.photoUrl,
    contentBlurhash: pic.contentBlurhash,
    photoId: pic.photoId,
    caption: pic.caption,
    isBlurred: pic.isBlurred,
  }));

  const showComplimentSection =
    variant == 'green' && matchType === 'pending' && !isPokeProfile;

  const analyticsFn = (index: number, showModalFn = false) => {
    if (showModalFn) {
      // AnalyticsManager.logEvent({
      //   eventType: EventEnum.MatchRecCard,
      //   eventName: 'Expand Pictures',
      //   properties: {
      //     otherUserId,
      //     index: index + 1,
      //     screen:
      //       variant == 'blue' ? 'Schmoozed you screen' : 'MatchRec Screen',
      //   },
      // });
    } else {
      // AnalyticsManager.logEvent({
      //   eventType: EventEnum.MatchRecCard,
      //   eventName: 'Tap on Pictures',
      //   properties: {
      //     otherUserId,
      //     index: index + 1,
      //     screen:
      //       variant == 'blue' ? 'Schmoozed you screen' : 'MatchRec Screen',
      //   },
      // });
    }
  };

  const onIndexChange = (index: number) => {
    setCurrentIndex(index);
    if (photos.length > index) {
      if (onSnapToIndex) onSnapToIndex(index);
    }
  };

  /*const { data: userData } = useUserDetailsQuery();
  const hasPhotos = useMemo(() => {
    return (
      (userData?.userMedia ?? []).filter(
        (media) => media.humanFaceReviewState !== 'PLACEHOLDER'
      ).length > 0
    );
  }, [userData?.userMedia]);
  const { aiProfileAssistantAvailable, isAiProfileLifetime } =
    useAiProfileFeatureStatus();

  const showAiPhotoNudge =
    (aiProfileAssistantAvailable &&
      !isAiProfileLifetime &&
      data.length > 2 &&
      (userData?.userMedia ?? []).length < 4) ||
    !hasPhotos;*/

  const [currentIndex, setCurrentIndex] = useState(0);
  const metaData = useMemo<ProfileSectionReplyMeta | undefined>(() => {
    if (photos.length === 0) return undefined;
    const itemIndex = photos.length > currentIndex ? currentIndex : 0;
    const { uri, photoId, caption } = photos[itemIndex];
    return {
      complimentedOnAsset: {
        id: photoId ?? 0,
        url: uri ?? '',
      },
      section: 'PHOTO_DUMP',
      meta: {
        photoDump: {
          id: photoId ?? 0,
          url: uri ?? '',
          caption: caption ?? '',
        },
      },
    };
  }, [currentIndex, photos]);

  return (
    <View>
      <View style={styles.contentWrapper}>
        <StyledText variant="h4">My photo dump</StyledText>
        <InteractiveCarousel
          loop
          analyticsFn={analyticsFn}
          data={photos}
          flowVariant={variant}
          imageHeight={(imageWidth * 4) / 3}
          imageWidth={imageWidth}
          likeSectionButton={likeSectionButton}
          modalTitle={modalTitle}
          otherUserName={otherUserName}
          showComplimentSection={showComplimentSection || showReplyButton}
          onAddPhotos={onAddPhotos}
          // onAddPhotosQuickly={onAddPhotosQuickly}
          onPressPhoto={onPressPhoto}
          onSnapToIndex={onIndexChange}
        />
      </View>
      <Show
        when={showComplimentSection}
        fallback={
          <Show when={showReplyButton}>
            <ReplyButtonView
              borderRadius={12}
              meta={metaData}
              section="PHOTO_DUMP"
              variant={variant}
            />
          </Show>
        }
      >
        <ComplimentSection
          borderRadius={12}
          section="PHOTO_DUMP"
          variant={variant}
        />
      </Show>
      <Show when={photos.length > 1}>
        {/* <Show when={photos.length + (showAiPhotoNudge ? 1 : 0) > 1}> */}
        <View style={styles.paginationBWrap}>
          {photos.map((item, i) => (
            <View
              key={item.photoId}
              style={
                currentIndex === i
                  ? variant === 'blue'
                    ? styles.bDotActive
                    : styles.gDotActive
                  : variant === 'blue'
                  ? styles.bDot
                  : styles.gDot
              }
            />
          ))}
          {/* <Show when={!!showAiPhotoNudge}>
            <View
              key="nudge-dot"
              style={
                currentIndex === photos.length
                  ? variant === 'blue'
                    ? styles.bDotActive
                    : styles.gDotActive
                  : variant === 'blue'
                  ? styles.bDot
                  : styles.gDot
              }
            />
          </Show> */}
        </View>
      </Show>
    </View>
  );
};

export default PhotoDumpField;
