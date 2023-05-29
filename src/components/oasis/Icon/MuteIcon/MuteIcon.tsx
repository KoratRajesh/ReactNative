import React from 'react';
import { ColorValue, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { dimensions, colors } from '@foundation';

type Props = {
  color?: ColorValue;
  size?: number;
};

const MuteIcon: React.FC<Props> = ({
  color = colors.white,
  size = dimensions[5],
}) => {
  return (
    <View style={{ aspectRatio: 1, width: size }}>
      <Svg fill="none" height="100%" viewBox="0 0 24 24" width="100%">
        <Path
          d="M12.0372 2.61646L5.5 8H3C2.44772 8 2 8.44772 2 9V14.5C2 15.0523 2.44772 15.5 3 15.5H6.5L12.0141 20.2789C12.7912 20.9523 14 20.4004 14 19.372V3.54278C14 2.52864 12.82 1.97177 12.0372 2.61646Z"
          stroke={color}
          strokeWidth={1.6}
        />
        <IconPaths color={color} />
      </Svg>
    </View>
  );
};

const IconPaths: React.FC<{ color: ColorValue }> = ({ color }) => {
  return (
    <>
      <Path
        d="M16.2441 7.33838C18.6913 11.0535 18.6341 13.1227 16.2441 16.8174"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={1.2}
      />
      <Path
        d="M19.9434 5.48877C23.0472 10.2009 22.9746 12.8253 19.9434 17.5115"
        stroke={color}
        strokeLinecap="round"
        strokeWidth={1.3}
      />
    </>
  );
};

export default MuteIcon;
