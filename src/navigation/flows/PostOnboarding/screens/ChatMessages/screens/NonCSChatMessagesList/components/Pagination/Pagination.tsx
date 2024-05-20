import { Show } from '@components';
import { colors } from '@foundation';
import { View } from 'react-native';
import Animated from 'react-native-reanimated';

const Pagination: React.FC<{
  index: number;
  backgroundColor: string;
  currentIndex: number;
}> = (props) => {
  const { index, backgroundColor, currentIndex } = props;
  const width = 10;

  return (
    <View
      style={{
        backgroundColor: colors._newColors.typography.vampireBlack,
        opacity: currentIndex != index ? 0.16 : 1,
        width,
        aspectRatio: 1,
        borderRadius: 50,
        overflow: 'hidden',
        transform: [
          {
            rotateZ: '0deg',
          },
        ],
      }}
    >
      <Show when={index == currentIndex}>
        <Animated.View
          style={{
            borderRadius: 50,
            backgroundColor,
            alignSelf: 'center',
            justifyContent: 'center',
            top: 2.5,
            width: width / 2,
            height: width / 2,
          }}
        />
      </Show>
    </View>
  );
};

export default Pagination;
