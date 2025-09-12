import { colors } from '@foundation';
import { View } from 'react-native';

const Pagination: React.FC<{
  index: number;
  backgroundColor: string;
  currentIndex: number;
  normalColor?: string;
  normalWidth?: number;
}> = (props) => {
  const { index, backgroundColor, currentIndex, normalColor, normalWidth } =
    props;
  const borderRadius = 5;
  return (
    <View
      style={{
        backgroundColor:
          currentIndex != index
            ? normalColor ?? colors.typography.vampireBlack
            : backgroundColor,
        opacity: currentIndex != index ? 0.2 : 1,
        width: currentIndex != index ? normalWidth ?? 4 : 6,
        aspectRatio: 1,
        borderRadius,
        overflow: 'hidden',
      }}
    />
  );
};

export default Pagination;
