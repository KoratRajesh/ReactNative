import { dimensions } from '@foundation';
import React from 'react';
import { View } from 'react-native';
import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg';
import { UnlikeIconProps } from './types';
const LikeIcon = ({
  size = dimensions[4],
  isSelected = false,
  ...props
}: UnlikeIconProps) => {
  return (
    <View style={{ aspectRatio: 1, height: size }}>
      {isSelected ? (
        <SelectedLikeIcon size={size} {...props} />
      ) : (
        <UnselectedLikeIcon size={size} {...props} />
      )}
    </View>
  );
};

export default React.memo(LikeIcon);

const UnselectedLikeIcon = ({
  size = dimensions[4],
  strokeColor = '#B0B0B0',
}: Omit<UnlikeIconProps, 'isSelected'>) => {
  return (
    <Svg fill="none" height={size} viewBox="0 0 16 16" width={size}>
      <Path
        d="M10.633 3.007c.348 1.298.424 2.239.399 3.592a3.81 3.81 0 01-.575 1.902c-.978 1.608-1.959 3.371-2.965 4.892-.521.787-1.493.403-1.38-.534.156-1.3.314-2.668.223-3.694-.025-.283-.296-.463-.574-.407l-2.554.506C1.832 9.537.706 8.171 1.235 6.873l1.231-3.017c.336-.823 1.041-1.45 1.917-1.6 3.392-.585 6.133-.096 6.25.751z"
        stroke={strokeColor}
        strokeWidth={1.2}
      />
      <Path
        d="M11 8.047h3.1a.4.4 0 00.4-.4v-5a.4.4 0 00-.4-.4H9.654c.846-.2 1.634 2.193 1.346 5.8z"
        stroke={strokeColor}
        strokeWidth={1.2}
      />
    </Svg>
  );
};

const SelectedLikeIcon = ({
  size = dimensions[4],
}: Omit<UnlikeIconProps, 'isSelected'>) => {
  return (
    <Svg fill="none" height={size} viewBox="0 0 16 16" width={size}>
      <G clipPath="url(#clip0_3416_10778)" fill="#0F5E92">
        <Path
          d="M10.633 2.46c.348 1.297.424 2.238.399 3.591a3.81 3.81 0 01-.575 1.903c-.978 1.608-1.959 3.37-2.965 4.891-.521.788-1.493.404-1.38-.534.156-1.3.314-2.667.223-3.694-.025-.282-.296-.462-.574-.407l-2.554.507C1.832 8.99.706 7.624 1.235 6.326l1.231-3.018c.336-.822 1.041-1.449 1.917-1.6 3.392-.584 6.133-.095 6.25.752z"
          stroke="#0F5E92"
          strokeWidth={1.2}
        />
        <Path d="M14.1 7.5h-1.6c.26-3.273-.079-5.71-.775-5.985L11.5 1.5a.368.368 0 01.225.015l2.402.16a.4.4 0 01.373.4V7.1a.4.4 0 01-.4.4z" />
      </G>
      <Defs>
        <ClipPath id="clip0_3416_10778">
          <Path d="M0 0H16V16H0z" fill="#fff" transform="rotate(180 8 8)" />
        </ClipPath>
      </Defs>
    </Svg>
  );
};
