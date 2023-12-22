import { View } from 'react-native';

const bg_black = 'rgba(5, 5, 5, 0.16)';

const Pagination: React.FC<{
  index: number;
  backgroundColor: string;
  currentIndex: number;
}> = (props) => {
  const { index, backgroundColor, currentIndex } = props;
  const width = 12;

  return (
    <View
      style={{
        backgroundColor: currentIndex != index ? bg_black : backgroundColor,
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
    />
  );
};

export default Pagination;
