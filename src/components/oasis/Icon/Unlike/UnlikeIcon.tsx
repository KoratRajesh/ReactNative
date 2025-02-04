import { View } from 'react-native';
import { colors, dimensions } from '@foundation';
import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg';
import { UnlikeIconProps } from './types';
const UnlikeIcon = ({ size = dimensions[4], isSelected }: UnlikeIconProps) => {
  return (
    <View style={{ aspectRatio: 1, height: size }}>
      <Svg fill="none" height={16} viewBox="0 0 16 16" width={16}>
        <G
          clipPath="url(#clip0_3416_10778)"
          fill={
            isSelected ? colors.primary.yaleBlue : colors.common.transparent
          }
        >
          <Path
            d="M10.633 2.46c.348 1.297.424 2.238.399 3.591a3.81 3.81 0 01-.575 1.903c-.978 1.608-1.959 3.37-2.965 4.891-.521.788-1.493.404-1.38-.534.156-1.3.314-2.667.223-3.694-.025-.282-.296-.462-.574-.407l-2.554.507C1.832 8.99.706 7.624 1.235 6.326l1.231-3.018c.336-.822 1.041-1.449 1.917-1.6 3.392-.584 6.133-.095 6.25.752z"
            strokeWidth={1.2}
            stroke={
              isSelected ? colors.primary.yaleBlue : colors.typography.tDisabled
            }
          />
          <Path
            d="M14.1 7.5h-1.6c.26-3.273-.079-5.71-.775-5.985L11.5 1.5a.368.368 0 01.225.015l2.402.16a.4.4 0 01.373.4V7.1a.4.4 0 01-.4.4z"
            strokeWidth={1.2}
            stroke={
              isSelected ? colors.primary.yaleBlue : colors.typography.tDisabled
            }
          />
        </G>
        <Defs>
          <ClipPath id="clip0_3416_10778">
            <Path d="M0 0H16V16H0z" fill="#fff" transform="rotate(180 8 8)" />
          </ClipPath>
        </Defs>
      </Svg>
    </View>
  );
};

export default UnlikeIcon;
