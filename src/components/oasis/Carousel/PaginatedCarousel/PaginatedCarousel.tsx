import { View } from 'react-native';
import Carousel from 'react-native-reanimated-carousel';
export type Props = {
  data: string[];
  width: number;
};
const PaginatedCarousel = ({ data, width }: Props) => {
  return <Carousel data={data} renderItem={() => <View />} width={width} />;
};

export default PaginatedCarousel;
