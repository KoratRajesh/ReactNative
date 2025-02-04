import { View } from 'react-native';
import { colors, dimensions } from '@foundation';
import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg';
import { LikeIconProps } from './types';
const LikeIcon = ({
  size = dimensions[4],
  isSelected = false,
}: LikeIconProps) => {
  return (
    <View style={{ aspectRatio: 1, height: size }}>
      <Svg fill="none" height={16} viewBox="0 0 16 16" width={16}>
        <G
          clipPath="url(#clip0_3416_10775)"
          fill={
            isSelected ? colors.primary.yaleBlue : colors.common.transparent
          }
        >
          <Path
            d="M5.367 13.54c-.348-1.297-.424-2.238-.399-3.591a3.81 3.81 0 01.575-1.903c.978-1.608 1.959-3.37 2.965-4.891.521-.788 1.493-.404 1.38.534-.156 1.3-.314 2.667-.223 3.694.025.282.296.462.574.407l2.554-.507c1.375-.273 2.501 1.093 1.972 2.391l-1.231 3.018c-.336.822-1.042 1.449-1.917 1.6-3.392.584-6.133.095-6.25-.752z"
            strokeWidth={1.2}
            stroke={
              isSelected ? colors.primary.yaleBlue : colors.typography.tDisabled
            }
          />
          <Path
            d="M1.9 8.5h1.6c-.26 3.273.079 5.71.775 5.985l.225.015a.368.368 0 01-.225-.015l-2.402-.16a.4.4 0 01-.373-.4V8.9c0-.22.18-.4.4-.4z"
            strokeWidth={1.2}
            stroke={
              isSelected ? colors.primary.yaleBlue : colors.typography.tDisabled
            }
          />
        </G>
        <Defs>
          <ClipPath id="clip0_3416_10775">
            <Path d="M0 0H16V16H0z" fill="#fff" />
          </ClipPath>
        </Defs>
      </Svg>
    </View>
  );
};

export default LikeIcon;
