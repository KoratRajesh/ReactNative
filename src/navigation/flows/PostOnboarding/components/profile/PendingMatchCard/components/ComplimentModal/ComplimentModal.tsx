import { View } from 'react-native';
import { BingeList as ComplimentBingeList } from '../../../../../screens/MatchRizz/components';
import { type Props } from './types';
import { colors } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
const ComplimentModal = ({ bingeList, name }: Props) => {
  const { top } = useSafeAreaInsets();
  return (
    <View
      style={{
        backgroundColor: colors.red,
        flex: 1,
        paddingTop: Math.max(top, 48),
      }}
    >
      <ComplimentBingeList
        bingeList={bingeList}
        index={0}
        name={name}
        reactToMatch={() => () => console.log('pppp')}
        onFocused={() => console.log('popp')}
      />
    </View>
  );
};

export default ComplimentModal;
