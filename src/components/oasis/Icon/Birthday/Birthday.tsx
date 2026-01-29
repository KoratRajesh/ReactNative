import React from 'react';
import Svg, { Path, Defs, LinearGradient, Stop } from 'react-native-svg';
import { Props } from '../types';
import { View } from 'react-native';
const BirthdayIcon = ({ size = 30 }: Props) => (
  <View style={{ aspectRatio: 1, width: size }}>
    <Svg fill="none" height={'100%'} viewBox="0 0 29 30" width={'100%'}>
      <Path
        d="M14.5 13.4761C12.9009 13.4761 8.72035 13.4761 5.60497 13.997C4.32769 14.2106 3.33253 15.1806 2.97496 16.4253C2.61426 17.6808 2.61426 18.2875 2.61426 20.4094C2.61426 22.5313 2.61426 23.138 2.97496 24.3934C3.33253 25.6382 4.32769 26.6082 5.60497 26.8217C8.72035 27.3428 12.9009 27.3428 14.5 27.3428C16.099 27.3428 20.2796 27.3428 23.395 26.8217C24.6723 26.6082 25.6674 25.6382 26.0249 24.3934C26.3857 23.138 26.3857 22.5313 26.3857 20.4094C26.3857 18.2875 26.3857 17.6808 26.0249 16.4253C25.6674 15.1806 24.6723 14.2106 23.395 13.997C20.2796 13.4761 16.099 13.4761 14.5 13.4761Z"
        fill="url(#paint0_linear_585_4505)"
        stroke="#1576BA"
        strokeWidth={2}
      />
      <Path
        d="M10.5381 18.8964C9.48667 19.8374 8.09824 20.4096 6.57616 20.4096C5.05797 20.4096 3.67275 19.8403 2.62231 18.9036C2.64356 17.8851 2.71746 17.32 2.97446 16.4255C3.33203 15.1808 4.32786 13.6774 5.60512 13.4638C8.72052 12.9429 12.9011 12.9429 14.5001 12.9429C16.0992 12.9429 20.2797 12.9429 23.395 13.4638C24.6723 13.6774 25.6669 15.1808 26.0244 16.4255C26.2816 17.3203 26.3554 17.8855 26.3766 18.9045C25.3262 19.8407 23.9416 20.4096 22.4238 20.4096C20.9017 20.4096 19.5133 19.8374 18.4619 18.8964C17.4105 19.8374 16.0221 20.4096 14.5 20.4096C12.9779 20.4096 11.5895 19.8374 10.5381 18.8964Z"
        fill="white"
        stroke="#1576BA"
        strokeLinejoin="round"
        strokeWidth={2}
      />
      <Path
        d="M7.19275 9.21411V13.0541"
        stroke="#1576BA"
        strokeLinecap="round"
        strokeWidth={2}
      />
      <Path
        d="M14.5232 9.21436V12.5058"
        stroke="#1576BA"
        strokeLinecap="round"
        strokeWidth={2}
      />
      <Path
        d="M21.707 9.21411V13.0541"
        stroke="#1576BA"
        strokeLinecap="round"
        strokeWidth={2}
      />
      <Path
        d="M7.19275 3.30005V3.87605"
        stroke="#1576BA"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
      />
      <Path
        d="M14.5232 3.30005V3.87605"
        stroke="#1576BA"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
      />
      <Path
        d="M21.707 3.30005V3.87605"
        stroke="#1576BA"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
      />
      <Defs>
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id="paint0_linear_585_4505"
          x1={14.5}
          x2={14.5}
          y1={16.109}
          y2={30.3267}
        >
          <Stop stopColor="#BEECFE" />
          <Stop offset={1} stopColor="#F5FDFF" />
        </LinearGradient>
      </Defs>
    </Svg>
  </View>
);
export default React.memo(BirthdayIcon);
