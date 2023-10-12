import { Keyboard, View } from 'react-native';
import { Bingelist, PhotoDump, Playlist, PovMemes } from './components';
import { type Props } from './types';
import ComplimentHeader from '../../profile/PendingMatchCard/components/ComplimentHeader';
import { usePendingMatches } from '@hooks';
import { ReactNode, useMemo } from 'react';
import styles from './styles';
import { ScreenFrame } from '@components';
import { colors } from '@foundation';
const ComplimentSheet = ({ closeModal, section, index }: Props) => {
  const { data: matchList } = usePendingMatches({
    select: (data) => data.pendingMatchList,
    notifyOnChangeProps: ['data'],
  });
  const localMatchData = useMemo(() => {
    if (matchList) {
      return matchList;
    } else {
      return [];
    }
  }, [matchList]);

  let componentToRender: ReactNode = null;
  switch (section) {
    case 'WATCHLIST':
      componentToRender = (
        <Bingelist
          bingeList={localMatchData[0].otherUserProfile.watchlist}
          index={index}
          reactToMatch={(compliment) => console.log(compliment)}
        />
      );
      break;
    case 'ARTISTS':
      componentToRender = (
        <Playlist
          index={index}
          playlist={localMatchData[0].otherUserProfile.artists}
          reactToMatch={(compliment) => console.log(compliment)}
        />
      );
      break;
    case 'POV_MEMES':
      componentToRender = (
        <PovMemes
          index={index}
          povMemes={localMatchData[0].matchCompatibility.pov}
          reactToMatch={(compliment) => console.log(compliment)}
        />
      );
      break;
    case 'PHOTO_DUMP':
      componentToRender = (
        <PhotoDump
          index={index}
          photos={localMatchData[0].otherUserProfile.userMedia}
          reactToMatch={(compliment) => console.log(compliment)}
        />
      );
      break;
    default:
      break;
  }
  const navigateToPrevScreen = () => {
    Keyboard.dismiss();
    console.log('navigate to next screen');
    closeModal();
  };

  return (
    <ScreenFrame
      colors={[colors.white, colors.white]}
      shouldCloseKeyboard={false}
    >
      <View style={styles.wrapper}>
        <ComplimentHeader navigateToPrevScreen={navigateToPrevScreen} />
        {componentToRender}
      </View>
    </ScreenFrame>
  );
};

export default ComplimentSheet;
