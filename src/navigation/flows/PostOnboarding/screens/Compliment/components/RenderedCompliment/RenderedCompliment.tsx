import {
  useFetchInitData,
  useLocalComplimentData,
  usePendingMatches,
  usePhotoNudge,
} from '@hooks';

import Bingelist from '../Bingelist';
import Memes from '../Memes';
import PersonalityInsight from '../PersonalityInsight';
import PhotoDump from '../PhotoDump';
import Playlist from '../Playlist';
import PovMemes from '../PovMemes';
import Prompt from '../Prompt';
import type { Props } from './types';
import { QueryKeyGenerator } from '@utils';
import { RegisteredWatchlistItem } from '@types';
import { TwoXMemeMatchQueryData } from '@hooks/matchData/useTwoXMemePendingMatches';
import { queryClient } from '@providers';
import { useMemo } from 'react';
import Interests from '../Interests';

const RenderedComponent = ({
  initialParams,
  profileID,
  userProfile,
  undoProfile,
  aiSearchProfile,
}: Props) => {
  const { data: initData } = useFetchInitData();
  const { data: localComplimentData } = useLocalComplimentData();
  const { data: matchList } = usePendingMatches({
    select: (data) => data.pendingMatchList,
    notifyOnChangeProps: ['data'],
  });

  const localMatch = useMemo(() => {
    if (userProfile) return userProfile;
    if (undoProfile) return undoProfile;
    if (aiSearchProfile) return aiSearchProfile;
    if (profileID) {
      const twoXMemePendingMatches =
        queryClient.getQueryData<TwoXMemeMatchQueryData>(
          QueryKeyGenerator.TwoXMemePendingMatches()
        );
      const list = twoXMemePendingMatches?.pendingMatchList;
      if (!list?.length) return null;

      return (
        list.find((user) => user?.otherUserProfile?.userId === profileID) ??
        null
      );
    }
    if (matchList && matchList.length > 0) {
      return matchList[0];
    }
    return null;
  }, [undoProfile, matchList, userProfile, profileID, aiSearchProfile]);

  const originalPhotos = localMatch?.otherUserProfile?.userMedia ?? [];
  const { isLocked, maxClearPhotos } = usePhotoNudge(originalPhotos.length);
  const showPhotoCount = isLocked ? maxClearPhotos : originalPhotos.length;

  const selectedSection = useMemo(
    () => localComplimentData?.currentCompliment.id ?? 'PHOTO_DUMP',
    [localComplimentData]
  );

  const excludeComplimentOnPovCardTypes =
    initData?.excludeComplimentOnPovCardTypes;

  const filteredPovMemes = useMemo(() => {
    if (!localMatch?.matchCompatibility?.pov) return [];

    return localMatch.matchCompatibility.pov
      .filter((p) => !excludeComplimentOnPovCardTypes?.includes(p.cardType))
      .filter(
        (item) =>
          item.cardType === 'schmooze_predicts' &&
          item.prompt !== undefined &&
          item.prompt.length > 0
      );
  }, [localMatch?.matchCompatibility?.pov, excludeComplimentOnPovCardTypes]);

  const ugcMemes = useMemo(
    () =>
      initialParams.memes ??
      localMatch?.otherUserProfile?.ugcUserData?.profileUgcMemes?.items ??
      [],
    [
      initialParams.memes,
      localMatch?.otherUserProfile?.ugcUserData?.profileUgcMemes?.items,
    ]
  );

  if (!localMatch) return null;

  const { section, index } = initialParams;

  switch (selectedSection) {
    case 'WATCHLIST':
      return (
        <Bingelist
          index={section === 'WATCHLIST' ? index : 0}
          bingeList={
            (localMatch.otherUserProfile.watchlist ??
              []) as RegisteredWatchlistItem[]
          }
        />
      );

    case 'ARTISTS':
      return (
        <Playlist
          index={section === 'ARTISTS' ? index : 0}
          playlist={localMatch.otherUserProfile.artists}
        />
      );

    case 'POV_MEMES':
      return (
        <PovMemes
          index={section === 'POV_MEMES' ? index : 0}
          povMemes={filteredPovMemes}
        />
      );

    case 'PHOTO_DUMP':
      return (
        <PhotoDump
          index={section === 'PHOTO_DUMP' ? index : 0}
          photos={originalPhotos.slice(0, showPhotoCount)}
        />
      );

    case 'PROMPTS':
      return (
        <Prompt
          key="PROMPTS"
          bioPromptResponses={localMatch.otherUserProfile.bioPromptResponses}
          index={section === 'PROMPTS' ? index : 0}
          type="PROMPT"
        />
      );

    case 'UGC_MEMES':
      return (
        <Memes index={section === 'UGC_MEMES' ? index : 0} memes={ugcMemes} />
      );

    case 'USER_MEME_INSIGHTS':
      return (
        <PersonalityInsight
          index={section === 'USER_MEME_INSIGHTS' ? index : 0}
          insights={localMatch.otherUserProfile.userMemeInsights}
        />
      );

    case 'USER_INTERESTS':
      return (
        <Interests
          gender={localMatch?.otherUserProfile?.gender}
          index={section === 'USER_INTERESTS' ? index : 0}
          interests={localMatch?.otherUserProfile?.userInterests ?? []}
        />
      );

    case 'BIO': {
      const userBio = localMatch.otherUserProfile.userBio;
      if (!userBio) return null;
      // Find the actual index of bio in the full raw array.
      // allPrompts items are raw Prompt type with is_external (snake_case).
      const allPrompts = localMatch.otherUserProfile.allPrompts ?? [];
      const bioOriginalIndex = allPrompts.findIndex(
        (ap) => !ap.isExternal && ap.prompt?.toLowerCase() === 'bio'
      );
      return (
        <Prompt
          key="BIO"
          index={0}
          type="BIO"
          bioPromptResponses={[
            {
              ...userBio,
              originalIndex: bioOriginalIndex,
            },
          ]}
        />
      );
    }

    default:
      return null;
  }
};

export default RenderedComponent;
