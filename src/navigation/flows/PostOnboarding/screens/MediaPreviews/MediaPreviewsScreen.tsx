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
import { useFetchInitData, useUserDetailsQuery } from '@hooks';
import { isMatchRecNudgeShown, setMatchRecNudgeShown } from '../MatchRec/types';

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
    isPokeProfile = false,
    showSendMessage = false,
    onPressSendReply,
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

  const openCompliment = useCallback(
    (index: number, section: SectionType) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.Preview,
        eventName: 'compliment CTA clicked',
        properties: { section: field },
      });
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
      });
    },
    [
      field,
      navigation,
      profileNudgePrompted,
      startTime,
      totalBackgroundTime,
      profileID,
      userProfile,
      onCloseComplimentScreen,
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
  const onTapSendReply = useCallback(
    (index: number) => {
      if (onPressSendReply) onPressSendReply(field, index);
      onTapClose();
    },
    [field, onPressSendReply, onTapClose]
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
          photos={data?.otherUserProfile.userMedia}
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
