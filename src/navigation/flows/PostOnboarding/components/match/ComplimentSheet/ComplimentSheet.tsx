import { View } from 'react-native';
import { Bingelist } from './components';
import { type Props } from './types';
import ComplimentHeader from '../../profile/PendingMatchCard/components/ComplimentHeader';
import { usePendingMatches } from '@hooks';
import { ReactNode, useMemo } from 'react';
import styles from './styles';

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

    default:
      break;
  }
  const navigateToPrevScreen = () => {
    console.log('navigate to next screen');
    closeModal();
  };

  return (
    <View style={styles.wrapper}>
      <ComplimentHeader navigateToPrevScreen={navigateToPrevScreen} />
      {componentToRender}
    </View>
  );
};

export default ComplimentSheet;
