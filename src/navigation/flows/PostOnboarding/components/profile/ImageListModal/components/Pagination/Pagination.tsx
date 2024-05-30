import { View } from 'react-native';
const whiteOpacityColor = 'rgba(255,255,255,0.32)';
const Pagination: React.FC<{
  index: number;
  backgroundColor: string;
  currentIndex: number;
}> = (props) => {
  const { index, backgroundColor, currentIndex } = props;
  const isActive = currentIndex === index;
  const width = isActive ? 6 : 4;

  return (
    <View
      style={{
        backgroundColor: isActive ? backgroundColor : whiteOpacityColor,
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
