import { colors } from '@foundation';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import React from 'react';

const ReadReceiptIcon = () => {
  return (
    <Svg fill="none" height={22} viewBox="0 0 22 22" width={22}>
      <Path
        clipRule="evenodd"
        d="M11 20.428a9.429 9.429 0 000-18.857A9.429 9.429 0 001.57 11a9.4 9.4 0 00.734 3.653c.591 2.545.586 3.814-.088 5.056-.17.312-.065.717.275.82 1.917.585 3.712-.199 4.28-1.1a9.39 9.39 0 004.228 1z"
        fill="url(#paint0_linear_4600_25698)"
        fillRule="evenodd"
      />
      <Path
        d="M2.305 14.653l.584-.136-.011-.05-.02-.047-.553.233zm-.088 5.056l-.527-.286.527.286zm.275.82l-.175.574.175-.574zm4.28-1.1l.269-.536-.487-.245-.29.462.507.32zM19.827 11A8.829 8.829 0 0111 19.83v1.2c5.538 0 10.028-4.49 10.028-10.03h-1.2zM11 2.172A8.829 8.829 0 0119.828 11h1.2C21.028 5.46 16.538.97 11 .97v1.2zM2.17 11A8.829 8.829 0 0111 2.17v-1.2C5.46.971.97 5.461.97 11h1.2zm.687 3.42A8.8 8.8 0 012.171 11h-1.2a10 10 0 00.78 3.885l1.107-.465zm-.114 5.575c.785-1.446.743-2.905.145-5.478l-1.168.271c.584 2.518.531 3.598-.031 4.635l1.054.572zm-.077-.04a.118.118 0 01.07.065v-.004c.001-.006.003-.014.007-.021l-1.054-.572c-.295.543-.179 1.435.627 1.68l.35-1.147zm3.596-.845c-.185.294-.634.646-1.303.854a3.91 3.91 0 01-2.293-.008l-.35 1.147a5.108 5.108 0 002.998.007c.85-.264 1.582-.754 1.964-1.361l-1.016-.64zm4.737.718a8.79 8.79 0 01-3.96-.935l-.538 1.072A9.99 9.99 0 0011 21.028v-1.2z"
        fill={colors.primary.yaleBlue}
      />
      <Path
        d="M5.986 11.56l2.216 2.216 4.803-5.704M10.984 13.215l.633.633 4.73-5.618"
        stroke={colors.primary.yaleBlue}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.29231}
      />
      <Defs>
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id="paint0_linear_4600_25698"
          x1={10.9999}
          x2={10.9999}
          y1={1.57129}
          y2={20.7314}
        >
          <Stop stopColor="#C9E7FA" />
          <Stop offset={1} stopColor="#fff" />
        </LinearGradient>
      </Defs>
    </Svg>
  );
};

export default React.memo(ReadReceiptIcon);
