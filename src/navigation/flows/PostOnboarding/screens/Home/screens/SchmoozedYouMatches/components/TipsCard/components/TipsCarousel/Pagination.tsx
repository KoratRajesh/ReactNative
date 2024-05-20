import { colors } from '@foundation';
import { View } from 'react-native';

const Pagination: React.FC<{
  index: number;
  backgroundColor: string;
  currentIndex: number;
}> = (props) => {
  const { index, backgroundColor, currentIndex } = props;
  const borderRadius = 5;
  return (
    <View
      style={{
        backgroundColor:
          currentIndex != index
            ? colors._newColors.typography.vampireBlack
            : backgroundColor,
        opacity: currentIndex != index ? 0.16 : 1,
        width: currentIndex != index ? 4 : 6,
        aspectRatio: 1,
        borderRadius,
        overflow: 'hidden',
      }}
    />
  );
};

export default Pagination;
