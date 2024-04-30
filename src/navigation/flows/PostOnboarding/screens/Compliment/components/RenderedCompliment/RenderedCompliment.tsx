import { ReactNode, useContext, useMemo } from 'react';
import Bingelist from '../Bingelist';
import Playlist from '../Playlist';

import type { Props } from './types';
import { SelectedSectionValueContext } from '../../providers';
import PovMemes from '../PovMemes';
import PhotoDump from '../PhotoDump';
import Prompt from '../Prompt';
import Memes from '../Memes';
import { useFetchInitData, usePendingMatches } from '@hooks';
import { SectionType } from '../../types';

const RenderedComponent = ({ initialParams, reactToMatch }: Props) => {
  const complimentableSections = useContext(SelectedSectionValueContext);

  const { data: excludeComplimentOnPovCardTypes } = useFetchInitData({
    select: (data) => data.excludeComplimentOnPovCardTypes,
  });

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
    let section: SectionType = 'PHOTO_DUMP';
    if (!complimentableSections) {
      section = initialParams.section;
    }

    complimentableSections?.forEach((providerData, providerId) => {
      if (providerData.isSelected) {
        section = providerId;
      }
    });

    return section;
  }, [complimentableSections, initialParams.section]);

  if (!localMatch) return null;
  let componentToRender: ReactNode = null;
  switch (selectedSection) {
    case 'WATCHLIST':
      componentToRender = (
        <Bingelist
          bingeList={localMatch.otherUserProfile.watchlist}
          index={index}
          reactToMatch={reactToMatch}
        />
      );
      break;
    case 'ARTISTS':
      componentToRender = (
        <Playlist
          index={index}
          playlist={localMatch.otherUserProfile.artists}
          reactToMatch={reactToMatch}
        />
      );
      break;
    case 'POV_MEMES':
      componentToRender = (
        <PovMemes
          index={index}
          reactToMatch={reactToMatch}
          povMemes={localMatch.matchCompatibility.pov.filter(
            (p) => !excludeComplimentOnPovCardTypes?.includes(p.cardType)
          )}
        />
      );
      break;
    case 'PHOTO_DUMP':
      componentToRender = (
        <PhotoDump
          index={index}
          photos={localMatch.otherUserProfile.userMedia}
          reactToMatch={reactToMatch}
        />
      );
      break;
    case 'PROMPTS':
      componentToRender = (
        <Prompt
          index={index}
          prompt={localMatch.otherUserProfile.bioPromptResponses[index].prompt}
          reactToMatch={reactToMatch}
          answer={
            localMatch.otherUserProfile.bioPromptResponses[index].response
          }
        />
      );
      break;
    case 'UGC_MEMES':
      componentToRender = (
        <Memes meme={initialParams.meta?.meme} reactToMatch={reactToMatch} />
      );
      break;
    default:
      break;
  }

  return componentToRender;
};

export default RenderedComponent;
