import { Dimensions, View } from 'react-native';
import { InteractiveCarousel, Show, StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';
import { dimensions } from '@foundation';
// import { AnalyticsManager, EventEnum } from '@managers';
import ComplimentSection from '../../ComplimentSection';
import { ReplyButtonView } from '../..';
import { ProfileSectionReplyMeta } from 'types/Chat/Message/UserSentMessage';
import { useMemo, useState } from 'react';

const PhotoDumpField = ({
  data,
  ownerName,
  variant,
  onSnapToIndex,
  matchType,
  likeSectionButton,
  onPressPhoto,
  isPokeProfile,
  onAddPhotosQuickly,
  otherUserName,
  showReplyButton = false,
}: Props) => {
  const modalTitle = `${ownerName}'s photo dump`;
  const imageWidth = Dimensions.get('screen').width - dimensions[10];
  const photos = data.map((pic) => ({
    uri: pic.photoUrl,
    contentBlurhash: pic.contentBlurhash,
    photoId: pic.photoId,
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

  const [currentIndex, setCurrentIndex] = useState(0);
  const metaData = useMemo<ProfileSectionReplyMeta | undefined>(() => {
    if (photos.length === 0) return undefined;
    const itemIndex = photos.length > currentIndex ? currentIndex : 0;
    const { uri, photoId } = photos[itemIndex];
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
          paginationEnabled
          analyticsFn={analyticsFn}
          data={photos}
          imageHeight={(imageWidth * 4) / 3}
          imageWidth={imageWidth}
          likeSectionButton={likeSectionButton}
          modalTitle={modalTitle}
          otherUserName={otherUserName}
          showComplimentSection={showComplimentSection || showReplyButton}
          onAddPhotosQuickly={onAddPhotosQuickly}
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
    </View>
  );
};

export default PhotoDumpField;
