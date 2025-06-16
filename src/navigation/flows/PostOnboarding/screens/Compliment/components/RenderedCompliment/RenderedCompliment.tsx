import { ReactNode, useMemo } from 'react';
import {
  useFetchInitData,
  useLocalComplimentData,
  usePendingMatches,
} from '@hooks';

import Bingelist from '../Bingelist';
import Memes from '../Memes';
import PersonalityInsight from '../PersonalityInsight';
import PhotoDump from '../PhotoDump';
import Playlist from '../Playlist';
import PovMemes from '../PovMemes';
import Prompt from '../Prompt';
import type { Props } from './types';

const RenderedComponent = ({ initialParams }: Props) => {
  const { data: excludeComplimentOnPovCardTypes } = useFetchInitData({
    select: (data) => data.excludeComplimentOnPovCardTypes,
  });
  const { data: localComplimentData } = useLocalComplimentData();

  const { data: matchList } = usePendingMatches({
    select: (data) => data.pendingMatchList,
    notifyOnChangeProps: ['data'],
  });

  const localMatch = useMemo(() => {
    if (!matchList) return null;
    return matchList[0];
  }, [matchList]);

  const { index, section, memes } = initialParams;

  const selectedSection = useMemo(() => {
    if (!localComplimentData) return 'PHOTO_DUMP';
    return localComplimentData.currentCompliment.id;
  }, [localComplimentData]);

  if (!localMatch) return null;
  let componentToRender: ReactNode = null;
  switch (selectedSection) {
    case 'WATCHLIST':
      componentToRender = (
        <Bingelist
          bingeList={localMatch.otherUserProfile.watchlist}
          index={section === 'WATCHLIST' ? index : 0}
        />
      );
      break;
    case 'ARTISTS':
      componentToRender = (
        <Playlist
          index={section === 'ARTISTS' ? index : 0}
          playlist={localMatch.otherUserProfile.artists}
        />
      );
      break;
    case 'POV_MEMES':
      componentToRender = (
        <PovMemes
          index={section === 'POV_MEMES' ? index : 0}
          povMemes={localMatch.matchCompatibility.pov
            .filter(
              (p) => !excludeComplimentOnPovCardTypes?.includes(p.cardType)
            )
            .filter(
              (item) =>
                item.cardType === 'schmooze_predicts' &&
                item.prompt !== undefined &&
                item.prompt.length > 0
            )}
        />
      );
      break;
    case 'PHOTO_DUMP':
      componentToRender = (
        <PhotoDump
          index={section === 'PHOTO_DUMP' ? index : 0}
          photos={localMatch.otherUserProfile.userMedia}
        />
      );
      break;
    case 'PROMPTS':
      componentToRender = (
        <Prompt
          bioPromptResponses={localMatch.otherUserProfile.bioPromptResponses}
          index={section === 'PROMPTS' ? index : 0}
        />
      );
      break;
    case 'UGC_MEMES':
      componentToRender = (
        <Memes
          index={section === 'UGC_MEMES' ? index : 0}
          memes={
            memes ??
            localMatch.otherUserProfile.ugcUserData.profileUgcMemes.items
          }
        />
      );
      break;
    case 'USER_MEME_INSIGHTS':
      componentToRender = (
        <PersonalityInsight
          index={section === 'USER_MEME_INSIGHTS' ? index : 0}
          insights={localMatch.otherUserProfile.userMemeInsights}
        />
      );
      break;
    default:
      break;
  }

  return componentToRender;
};

export default RenderedComponent;
