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

  const { index } = initialParams;

  const selectedSection = useMemo(() => {
    console.log('====> ' + JSON.stringify(localComplimentData));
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
          index={index}
        />
      );
      break;
    case 'ARTISTS':
      componentToRender = (
        <Playlist
          index={index}
          playlist={localMatch.otherUserProfile.artists}
        />
      );
      break;
    case 'POV_MEMES':
      componentToRender = (
        <PovMemes
          index={index}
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
          index={index}
          photos={localMatch.otherUserProfile.userMedia}
        />
      );
      break;
    case 'PROMPTS':
      componentToRender = (
        <Prompt
          bioPromptResponses={localMatch.otherUserProfile.bioPromptResponses}
          index={index}
        />
      );
      break;
    case 'UGC_MEMES':
      componentToRender = (
        <Memes
          memes={initialParams.meta?.meme ? [initialParams.meta?.meme] : []}
        />
      );
      break;
    case 'PERSONALITY_INSIGHT':
      componentToRender = (
        <PersonalityInsight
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
