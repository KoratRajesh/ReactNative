import { View } from 'react-native';
import { BingeList as ComplimentBingeList } from '../../../../../screens/MatchRizz/components';
import { type Props } from './types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ComplimentHeader from '../ComplimentHeader';
const ComplimentModal = ({ bingeList, name, closeModal }: Props) => {
  const navigateToPrevScreen = () => {
    console.log('navigate to next screen');
    closeModal();
  };
  const { top } = useSafeAreaInsets();
  return (
    <View
      style={{
        paddingTop: Math.max(top, 48),
        flex: 1,
        flexDirection: 'column',
      }}
    >
      <ComplimentHeader navigateToPrevScreen={navigateToPrevScreen} />
      <ComplimentBingeList
        bingeList={bingeList}
        index={0}
        name={name}
        reactToMatch={(compliment) => () => console.log('pppp', compliment)}
        onFocused={() => console.log('popp')}
      />
    </View>
  );
};

export default ComplimentModal;
