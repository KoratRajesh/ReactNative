import * as Haptics from 'expo-haptics';

import {
  BaseButton,
  BookmarkIcon,
  Divider,
  HighlightedText,
  InfoIcon,
  PlusIcon,
  ReportIcon,
  ShareIcon,
  Show,
  StyledText,
} from '@components';

import { colors } from '@foundation';
import {
  useBookmarkMemeMutation,
  useDeleteBookmarkMutation,
  useSwipeableContent,
} from '@hooks';
import { useQueryClient } from '@providers';
import { MemeSwipeableItem } from '@types';
import { QueryKeyGenerator } from '@utils';
import { Pressable, View } from 'react-native';
import { useMemeShareSheet } from '../../providers';
import styles from './styles';
import { AnalyticsManager, EventEnum } from '@managers';
import { AddToProfileProps, CreatorInfoProps, Props } from './types';
import FastImage from 'react-native-fast-image';

const MoreOptionsBottomSheet = ({
  item,
  onPressReport,
  onPresShare,
  onPressMemeReason,
  onPressCreatorInfo,
  onPreAddToMyProfile,
  onPreInfo,
}: Props) => {
  const { data: meme } = useSwipeableContent({
    select: (queryData) => {
      if (!queryData) return undefined;
      const list = queryData.list.filter((meme) => meme.id === item?.id);
      if (list.length > 0) {
        return list[0];
      } else {
        return undefined;
      }
    },
    notifyOnChangeProps: ['data'],
  });

  const client = useQueryClient();
  const { showSheet: showMemeShareSheet } = useMemeShareSheet();
  const saveBookmarkMutation = useBookmarkMemeMutation({});
  const deleteBookmarkMutation = useDeleteBookmarkMutation({});

  const handleMemeReason = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeBottomSheet,
      eventName: 'Why are you seeing this meme?',
      properties: {
        memeId: item?.id ?? -1,
      },
    });
    onPressMemeReason();
  };

  const handleReport = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeBottomSheet,
      eventName: 'Report',
      properties: {
        memeId: item?.id ?? -1,
      },
    });
    onPressReport();
  };

  const handleBookmark = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeBottomSheet,
      eventName: 'Bookmark',
      properties: {
        memeId: item?.id ?? -1,
      },
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (meme?.isBookmarked) {
      deleteBookmarkMutation.mutateAsync({ bookmarkId: meme.bookmarkId ?? -1 });
      client.setQueryData(
        QueryKeyGenerator.SwipeableMemes(),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (oldData: any) => {
          const newData = oldData.list.filter(
            (item: MemeSwipeableItem) => item.id === meme.id
          )[0] as MemeSwipeableItem;
          const old = oldData.list.filter(
            (item: MemeSwipeableItem) => item.id !== meme.id
          );
          return {
            ...oldData,
            list: [
              {
                ...newData,
                bookmarkId: -1,
                isBookmarked: false,
              },
              ...old,
            ],
          };
        }
      );
    } else {
      if (!meme?.id) return;
      const { bookmarkId } = await saveBookmarkMutation.mutateAsync({
        postId: meme?.id ?? -1,
      });
      client.setQueryData(
        QueryKeyGenerator.SwipeableMemes(),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (oldData: any) => {
          const newData = oldData.list.filter(
            (item: MemeSwipeableItem) => item.id === meme?.id
          )[0] as MemeSwipeableItem;
          const old = oldData.list.filter(
            (item: MemeSwipeableItem) => item.id !== meme?.id
          );
          return {
            ...oldData,
            list: newData
              ? [
                  {
                    ...newData,
                    bookmarkId,
                    isBookmarked: true,
                  },
                  ...old,
                ]
              : [...old],
          };
        }
      );
    }
  };

  return (
    <View style={styles.wrapper}>
      <Show when={!!item?.creatorDetails}>
        <>
          <Pressable onPress={onPressCreatorInfo}>
            <MemeCreatorInfoView
              profilePhoto={item?.creatorDetails?.profilePhoto ?? ''}
              handleName={
                item?.creatorDetails?.handleName ?? item?.handleName ?? ''
              }
            />
          </Pressable>
          <Divider color={colors.divider.dividerWhiteDiv} />
        </>
      </Show>
      <AddToMyProfileView
        imageUrl={item?.contentUrl ?? item?.thumbnailUrl ?? ''}
        onPreAddToMyProfile={onPreAddToMyProfile}
        onPreInfo={onPreInfo}
      />
      <Divider color={colors.divider.dividerWhiteDiv} />
      <Pressable
        style={styles.reasonWrap}
        onPress={() => {
          AnalyticsManager.logEvent({
            eventType: EventEnum.MemeBottomSheet,
            eventName: 'Share',
            properties: {
              memeId: item?.id ?? -1,
            },
          });
          onPresShare();
          showMemeShareSheet({
            id: meme?.id ?? -1,
            shareUrl: meme?.shareUrl ?? '',
            type: meme?.type ?? 'image',
            screen: 'Feed Screen',
            flow: 'post',
            shareThumbnailUrl: meme?.shareThumbnailUrl ?? '',
          });
        }}
      >
        <ShareIcon
          color={colors.typography.vampireBlack}
          size={20}
          strokeWidth={2.2}
        />
        <StyledText style={styles.whySeeingText} variant="b1-m">
          Share
        </StyledText>
      </Pressable>
      <Pressable style={styles.reasonWrap} onPress={handleBookmark}>
        <BookmarkIcon
          size={20}
          strokeWidth={2.2}
          color={
            meme?.isBookmarked
              ? colors.primary.yaleBlue
              : colors.typography.vampireBlack
          }
          fillColor={
            meme?.isBookmarked
              ? colors.primary.yaleBlue
              : colors.common.transparent
          }
        />
        <StyledText style={styles.whySeeingText} variant="b1-m">
          Bookmark
        </StyledText>
      </Pressable>
      <Pressable style={styles.reasonWrap} onPress={handleMemeReason}>
        <InfoIcon color={colors.typography.vampireBlack} size={20} />
        <StyledText style={styles.whySeeingText} variant="b1-m">
          Why am I seeing this meme?
        </StyledText>
      </Pressable>
      <Pressable style={styles.reportWrap} onPress={handleReport}>
        <ReportIcon color={colors.semantics.cinnamonRed} size={20} />
        <StyledText style={styles.reportText} variant="b1-m">
          Report
        </StyledText>
      </Pressable>
    </View>
  );
};

export default MoreOptionsBottomSheet;

const AddToMyProfileView = ({
  onPreInfo,
  onPreAddToMyProfile,
  imageUrl,
}: AddToProfileProps) => {
  return (
    <View style={styles.addToProfileWrap}>
      <Pressable style={styles.infoIcon} onPress={onPreInfo}>
        <InfoIcon color={colors.primary.yaleBlue} size={16} />
      </Pressable>
      <FastImage
        resizeMode="cover"
        source={{ uri: imageUrl }}
        style={styles.memeImage}
      />
      <HighlightedText
        backgroundColor={colors.background.tidalGreen}
        color={colors.typography.vampireBlack}
        coloredWords={['Show off your humor']}
        normalColor={colors.typography.vampireBlack}
        text={`Show off your humor! Add this to your profile & attract matches`}
      />
      <BaseButton
        label="Add to my profile"
        size="sm"
        icon={
          <PlusIcon color={colors.common.white} size={16} strokeWidth={1.8} />
        }
        onPress={onPreAddToMyProfile}
      />
    </View>
  );
};

const MemeCreatorInfoView = ({
  handleName,
  profilePhoto,
}: CreatorInfoProps) => {
  return (
    <View style={styles.creatorInfoWrap}>
      <Show
        when={profilePhoto.length > 0}
        fallback={
          <FastImage
            resizeMode="contain"
            source={require('@images/UGCFlow/featured-avtar.webp')}
            style={styles.creatorImageFrame}
          />
        }
      >
        <View style={styles.creatorInfoView}>
          <FastImage
            resizeMode="contain"
            source={require('@images/UGCFlow/fc-frame.webp')}
            style={styles.creatorImageFrame}
          />
          <FastImage
            resizeMode="cover"
            source={{ uri: profilePhoto ?? '' }}
            style={styles.creatorImage}
          />
        </View>
      </Show>
      <View style={styles.creatorInfo}>
        <View style={styles.creatorInfoInside}>
          <View style={styles.creatorHandleInfo}>
            <StyledText style={styles.info} variant="h4">
              {handleName}
            </StyledText>
            <FastImage
              resizeMode="contain"
              source={require('@images/profile-verification-screen/blue-tick.webp')}
              style={styles.handleVerifiedIcon}
            />
          </View>
          <FastImage
            source={require('@assets/images/common/Forward.webp')}
            style={styles.forwardIcon}
          />
        </View>
        <StyledText style={styles.vibeWithMemeText} variant="b2-m">
          Vibe with this meme? Click to know more about this creator
        </StyledText>
      </View>
    </View>
  );
};
