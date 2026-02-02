import { AppState, AppStateStatus, View } from 'react-native';
import type { Props, RenderedComponentProps } from './types';
import styles from './styles';
import {
  Bingelist,
  PersonalityInsight,
  PhotoDump,
  Playlist,
  PovCards,
  UgcMemes,
} from './components';
import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
import { BottomSheet, BottomSheetRef } from '@components';
import { AiComplimentNudgeSheet } from '../../components/profile/PendingMatchCard/components';
import { SectionType } from '@api/v1';
import { useMatchRecEligibleNudgeTrigger } from '../../utils';
import {
  useFetchAvailableItems,
  useFetchInitData,
  useUserDetailsQuery,
} from '@hooks';
import { isMatchRecNudgeShown, setMatchRecNudgeShown } from '../MatchRec/types';
import { ProfileSectionReplyMeta } from 'types/Chat/Message/UserSentMessage';

const MediaPreviewsScreen = ({ navigation, route }: Props) => {
  const {
    data,
    field,
    index,
    matchType,
    profileNudgePrompted,
    otherUserId,
    startTime,
    profileID,
    userProfile,
    undoProfile,
    isPokeProfile = false,
    showSendMessage = false,
    onPressSendReply,
    sourceName,
  } = route.params;

  const onTapClose = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  }, [navigation]);

  const appState = useRef(AppState.currentState);
  const backgroundStartTime = useRef<number | null>(null);
  const [totalBackgroundTime, setTotalBackgroundTime] = useState(0);
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (
        appState.current.match(/active|inactive/) &&
        nextAppState === 'background'
      ) {
        backgroundStartTime.current = Date.now();
      }
      if (
        appState.current === 'background' &&
        nextAppState.match(/active|inactive/)
      ) {
        if (backgroundStartTime.current) {
          const timeSpent = Date.now() - backgroundStartTime.current;
          setTotalBackgroundTime((prev) => prev + timeSpent);
          backgroundStartTime.current = null;
        }
      }
      appState.current = nextAppState;
    };
    const subscription = AppState.addEventListener(
      'change',
      handleAppStateChange
    );
    return () => {
      subscription.remove();
    };
  }, [totalBackgroundTime]);

  const aiComplimentGuideSheetRef = useRef<BottomSheetRef>(null);
  const { data: userDetails } = useUserDetailsQuery({});
  const { data: initData } = useFetchInitData();
  const { isNudgeEligible, markNudgeShown } = useMatchRecEligibleNudgeTrigger();
  const onCloseComplimentScreen = useCallback(() => {
    if (
      matchType === 'pending' &&
      data?.otherUserProfile.gender === 'Female' &&
      userDetails?.gender === 'Male' &&
      (initData?.isAiComplimentEnabled ?? false)
    ) {
      const showModal =
        !isMatchRecNudgeShown &&
        isNudgeEligible('AI_COMPLIMENT', data?.otherUserProfile.userId);
      if (showModal) {
        setMatchRecNudgeShown(true);
        markNudgeShown('AI_COMPLIMENT', data?.otherUserProfile.userId);
        aiComplimentGuideSheetRef.current?.present();
      }
    }
  }, [
    isNudgeEligible,
    data?.otherUserProfile.gender,
    data?.otherUserProfile.userId,
    userDetails?.gender,
    initData?.isAiComplimentEnabled,
    markNudgeShown,
    matchType,
  ]);

  const { data: purchasedItemsDetails } = useFetchAvailableItems();
  const totalUndosLeft = purchasedItemsDetails?.itemsAvailable.undoSnooze ?? 0;

  const openCompliment = useCallback(
    (index: number, section: SectionType) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.Preview,
        eventName: 'compliment CTA clicked',
        properties: { section: field },
      });
      if (undoProfile && totalUndosLeft < 1) {
        navigation.navigate('Monetization', {
          screen: 'Pricing',
          params: {
            groupType: 'UNDO_SNOOZE',
            isSwipeable: false,
            source:
              route.params.undoFrom === 'shortcut'
                ? 'Shortcut screen'
                : route.params.undoFrom === 'global-ai-search'
                ? 'Global AI Search'
                : 'Meme Card',
          },
        });
        return;
      }
      navigation.navigate('Compliment', {
        section,
        index: index,
        nudgePrompted: profileNudgePrompted ?? false,
        flow: 'normal',
        startTime: Math.max(startTime - totalBackgroundTime, 0),
        profileID: profileID,
        userProfile: userProfile,
        onClose: onCloseComplimentScreen,
        fromAICompliment: false,
        undoProfile: undoProfile,
        sourceName: sourceName ?? 'U1 Profile',
        undoFrom: route.params.undoFrom,
        aiSearchProfile: route.params.aiSearchProfile,
      });
    },
    [
      field,
      undoProfile,
      totalUndosLeft,
      navigation,
      profileNudgePrompted,
      startTime,
      totalBackgroundTime,
      profileID,
      userProfile,
      onCloseComplimentScreen,
      sourceName,
      route.params.undoFrom,
      route.params.aiSearchProfile,
    ]
  );

  const onTapUseAiCompliment = () => {
    aiComplimentGuideSheetRef.current?.dismiss();
    openCompliment(0, 'PHOTO_DUMP');
  };

  const onTapCompliment = useCallback(
    (index: number) => {
      if (isPokeProfile) return;
      AnalyticsManager.logEvent({
        eventType: EventEnum.Preview,
        eventName: 'compliment CTA clicked',
        properties: { section: field },
      });
      openCompliment(index, field);
    },
    [isPokeProfile, field, openCompliment]
  );

  const getMetaData = useCallback(
    (index: number): ProfileSectionReplyMeta | undefined => {
      if (!data) return undefined;

      switch (field) {
        case 'WATCHLIST': {
          const item = data.otherUserProfile.watchlist?.[index];
          if (!item) return undefined;
          const { externalId: id, thumbnailUrl, name } = item;
          return {
            complimentedOnAsset: { id, url: thumbnailUrl },
            section: 'WATCHLIST',
            meta: { watchlist: { id, url: thumbnailUrl, name } },
          };
        }
        case 'ARTISTS': {
          const item = data.otherUserProfile.artists?.[index];
          if (!item) return undefined;
          const { id, thumbnailUrl: url, name } = item;
          return {
            complimentedOnAsset: { id, url },
            section: 'ARTISTS',
            meta: { artists: { id, url, name } },
          };
        }
        case 'PHOTO_DUMP': {
          const item = data.otherUserProfile.userMedia?.[index];
          if (!item) return undefined;
          const { photoUrl: url, userMediaId: id } = item;
          return {
            complimentedOnAsset: { id, url },
            section: 'PHOTO_DUMP',
            meta: { photoDump: { id, url } },
          };
        }
        case 'POV_MEMES': {
          const items = data.matchCompatibility.pov?.filter(
            (item) => item.cardType === 'schmooze_predicts'
          );
          const item = items?.[index];
          if (!item) return undefined;
          const {
            postId: id,
            contentUrl: url,
            thumbnailUrl: thumbnail_url,
            cardType: card_type,
            contentType,
            cardDetails,
            prompt,
          } = item;
          const povCompliment = { card_type };
          switch (card_type) {
            case 'common_insights':
              povCompliment['common_insights'] = {
                id,
                url,
                thumbnail_url,
                prompt: cardDetails?.commonInsights?.prompt ?? '',
                content_type: contentType ?? '',
              };
              break;
            case 'compatible_tags':
              povCompliment['compatible_tags'] = {
                header: cardDetails?.compatibleTags?.header ?? '',
                tags: cardDetails?.compatibleTags?.tags ?? [],
              };
              break;
            case 'schmooze_predicts':
              povCompliment['schmooze_predicts'] = {
                id,
                url,
                thumbnail_url,
                content_type: contentType ?? '',
                prompt: prompt ?? '',
                prompt_header:
                  cardDetails?.schmoozePredicts?.promptHeader ?? '',
              };
              break;
          }
          return {
            complimentedOnAsset: { id, url, thumbnail_url },
            section: 'POV_MEMES',
            meta: { povMemes: povCompliment },
          };
        }
        case 'PROMPTS': {
          const item = data.otherUserProfile.bioPromptResponses?.[index];
          if (!item) return undefined;
          const { prompt, response: bio } = item;
          return {
            complimentedOnAsset: { id: index, meta: { bio, prompt } },
            section: 'PROMPTS',
            meta: { prompts: { bio, prompt } },
          };
        }
        case 'UGC_MEMES': {
          const item =
            data.otherUserProfile.ugcUserData?.profileUgcMemes?.items?.[index];
          if (!item) return undefined;
          const {
            ugcMemeId: id,
            url,
            thumbnailUrl,
            mediaType: contentType,
          } = item;
          return {
            complimentedOnAsset: { id, url },
            section: 'UGC_MEMES',
            meta: { ugcMemes: { id, url, thumbnailUrl, contentType } },
          };
        }
        case 'USER_MEME_INSIGHTS': {
          const item = data.otherUserProfile.userMemeInsights?.[index];
          if (!item) return undefined;
          const {
            id,
            gradient,
            graphic,
            highlightWords,
            insightText,
            pattern,
            isMothersDayInsight,
          } = item;
          return {
            complimentedOnAsset: { id },
            section: 'USER_MEME_INSIGHTS',
            meta: {
              userMemeInsights: {
                gradient,
                graphic,
                highlightWords,
                id,
                insightText,
                pattern,
                isMothersDayInsight,
              },
            },
          };
        }
        default:
          return undefined;
      }
    },
    [data, field]
  );

  const onTapSendReply = useCallback(
    (index: number) => {
      const meta = getMetaData(index);
      if (onPressSendReply && meta) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.Preview,
          eventName: 'Send message CTA',
          properties: {
            source: meta.section,
          },
        });
        onPressSendReply(meta);
      }
      onTapClose();
    },
    [getMetaData, onPressSendReply, onTapClose]
  );

  return (
    <>
      <View style={styles.wrapper}>
        <RenderedFieldList
          data={data}
          index={index}
          otherUserId={otherUserId}
          section={field}
          showCompliment={matchType === 'pending' && !isPokeProfile}
          showSendMessage={showSendMessage}
          onTapClose={onTapClose}
          onTapCompliment={onTapCompliment}
          onTapSendReply={onTapSendReply}
        />
      </View>
      <BottomSheet ref={aiComplimentGuideSheetRef}>
        <AiComplimentNudgeSheet
          name={data?.otherUserProfile?.firstName ?? ''}
          onTapUseAiCompliment={onTapUseAiCompliment}
        />
      </BottomSheet>
    </>
  );
};

export default MediaPreviewsScreen;

const RenderedFieldList = ({
  index,
  section,
  data,
  onTapClose,
  showCompliment,
  onTapCompliment,
  otherUserId,
  showSendMessage,
  onTapSendReply,
}: RenderedComponentProps) => {
  let componentToRender: ReactNode = null;

  const photos = data?.otherUserProfile.userMedia.map((pic, index) => ({
    photoUrl: pic.photoUrl,
    contentBlurhash: pic.contentBlurhash,
    userMediaId: pic.userMediaId,
    mediaType: pic.mediaType,
    thumbnailUrl: pic.thumbnailUrl,
    caption:
      index % 3 === 0
        ? ``
        : index % 2 === 0
        ? `Life is better when you're laughing 🍀`
        : `Just enjoying this moment and letting it be simple ✨`,
  }));

  switch (section) {
    case 'WATCHLIST':
      componentToRender = (
        <Bingelist
          index={index}
          showCompliment={showCompliment}
          showSendMessage={showSendMessage}
          bingeList={data?.otherUserProfile.watchlist.map(
            (item) => item.thumbnailUrl
          )}
          onTapClose={onTapClose}
          onTapCompliment={onTapCompliment}
          onTapSendReply={onTapSendReply}
        />
      );
      break;
    case 'ARTISTS':
      componentToRender = (
        <Playlist
          index={index}
          playlist={data?.otherUserProfile.artists}
          showCompliment={showCompliment}
          showSendMessage={showSendMessage}
          onTapClose={onTapClose}
          onTapCompliment={onTapCompliment}
          onTapSendReply={onTapSendReply}
        />
      );
      break;
    case 'POV_MEMES':
      componentToRender = (
        <PovCards
          index={index}
          povDetails={data?.matchCompatibility.pov}
          showCompliment={showCompliment}
          showSendMessage={showSendMessage}
          onTapClose={onTapClose}
          onTapCompliment={onTapCompliment}
          onTapSendReply={onTapSendReply}
        />
      );
      break;
    case 'PHOTO_DUMP':
      componentToRender = (
        <PhotoDump
          index={index}
          // photos={data?.otherUserProfile.userMedia}
          photos={photos}
          showCompliment={showCompliment}
          showSendMessage={showSendMessage}
          onTapClose={onTapClose}
          onTapCompliment={onTapCompliment}
          onTapSendReply={onTapSendReply}
        />
      );
      break;
    case 'UGC_MEMES':
      componentToRender = (
        <UgcMemes
          index={index}
          memes={data?.otherUserProfile.ugcUserData.profileUgcMemes.items}
          otherUserId={otherUserId}
          showCompliment={showCompliment}
          showSendMessage={showSendMessage}
          onTapClose={onTapClose}
          onTapCompliment={onTapCompliment}
          onTapSendReply={onTapSendReply}
        />
      );

      break;
    case 'USER_MEME_INSIGHTS':
      componentToRender = (
        <PersonalityInsight
          index={index}
          insights={data?.otherUserProfile.userMemeInsights}
          showCompliment={showCompliment}
          showSendMessage={showSendMessage}
          onTapClose={onTapClose}
          onTapCompliment={onTapCompliment}
          onTapSendReply={onTapSendReply}
        />
      );
      break;
    default:
      break;
  }

  return componentToRender;
};
