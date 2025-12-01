import { colors, dimensions } from '@foundation';
import React from 'react';
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg';

export const CropIcon = React.memo(
  ({ height = 16, width = 16 }: { height: number; width: number }) => {
    return (
      <Svg fill="none" height={height} viewBox="0 0 16 16" width={width}>
        <Path
          d="M4.34074 1.14301L4.2597 10.4937C4.2597 10.8243 4.39106 11.1415 4.62487 11.3753C4.85868 11.6091 5.1758 11.7404 5.50646 11.7404H14.8571"
          stroke="#EBFFAF"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.6"
        />
        <Path
          d="M1.14282 4.34093L10.4935 4.25989C10.8242 4.25989 11.1413 4.39124 11.3751 4.62505C11.6089 4.85887 11.7402 5.17598 11.7402 5.50664V14.8573"
          stroke="#EBFFAF"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.6"
        />
      </Svg>
    );
  }
);

export const MikeIcon = React.memo(
  ({
    size = dimensions[6],
    color = colors.common.white,
  }: {
    size?: number;
    color?: string;
  }) => {
    return (
      <Svg fill="none" height={size} viewBox="0 0 26 26" width={size}>
        <Path
          d="M12.9998 1.2998C12.1379 1.2998 11.3113 1.63733 10.7019 2.23813C10.0924 2.83892 9.75 3.65378 9.75 4.50343V13.0464C9.75 13.8961 10.0924 14.7109 10.7019 15.3117C11.3113 15.9125 12.1379 16.2501 12.9998 16.2501C13.8617 16.2501 14.6883 15.9125 15.2978 15.3117C15.9073 14.7109 16.2497 13.8961 16.2497 13.0464V4.50343C16.2497 3.65378 15.9073 2.83892 15.2978 2.23813C14.6883 1.63733 13.8617 1.2998 12.9998 1.2998V1.2998Z"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        />
        <Path
          d="M20.8034 10.4004V12.7115C20.8034 14.8569 19.9816 16.9144 18.5188 18.4313C17.056 19.9483 15.072 20.8006 13.0033 20.8006C10.9345 20.8006 8.95054 19.9483 7.48773 18.4313C6.02492 16.9144 5.20313 14.8569 5.20312 12.7115V10.4004"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        />
        <Path
          d="M13 20.8008V24.7008"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        />
        <Path
          d="M10.5625 24.7012H15.4376"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        />
      </Svg>
    );
  }
);

export const CallIcon = React.memo(
  ({
    size = dimensions[6],
    color = colors.common.white,
  }: {
    size?: number;
    color?: string;
  }) => {
    return (
      <Svg fill="none" height={size} viewBox="0 0 24 24" width={size}>
        <Path
          d="M3.71809 14.9238L1.95291 12.9823C1.79515 12.8258 1.67188 12.638 1.59098 12.431C1.51009 12.2239 1.47336 12.0022 1.48315 11.78C1.49294 11.5577 1.54903 11.3399 1.64783 11.1404C1.74663 10.941 1.88597 10.7642 2.05691 10.6216C3.98505 9.0707 6.2492 7.99301 8.66742 7.47509C10.8995 6.97544 13.2132 6.97315 15.4442 7.46837C17.8714 7.98483 20.1417 9.06601 22.0711 10.6243C22.2412 10.7662 22.3799 10.942 22.4782 11.1406C22.5766 11.3391 22.6325 11.5561 22.6424 11.7776C22.6522 11.9991 22.6159 12.2203 22.5356 12.4272C22.4553 12.6341 22.3329 12.822 22.1761 12.9792L20.407 14.9239C20.1353 15.2009 19.7724 15.3699 19.3859 15.3994C18.9993 15.4289 18.6155 15.3168 18.306 15.0841C17.6928 14.614 17.0282 14.2149 16.325 13.8945C16.047 13.7686 15.8111 13.5656 15.6452 13.3095C15.4793 13.0534 15.3903 12.755 15.4621 12.2008L15.4279 11.1194C13.2108 10.5117 10.8695 10.514 8.65111 11.1261L8.75797 12.4566C8.75596 12.762 8.66645 13.0605 8.50004 13.3169C8.33364 13.5733 8.09732 13.7768 7.81908 13.9032C7.1152 14.2251 6.44983 14.6255 5.83568 15.0968C5.52241 15.3327 5.13359 15.4455 4.74315 15.4136C4.35271 15.3817 3.9879 15.2074 3.71809 14.9238Z"
          fill={color}
        />
      </Svg>
    );
  }
);

export const MikeOff = React.memo(
  ({
    size = dimensions[6],
    color = colors.semantics.cinnamonRed,
  }: {
    size?: number;
    color?: string;
  }) => {
    return (
      <Svg fill="none" height={size} viewBox="0 0 24 24" width={size}>
        <Path
          d="M8.99994 9.35461L8.99994 12.0428C8.99994 12.8271 9.31601 13.5793 9.87862 14.1338C10.4412 14.6884 11.2043 15 11.9999 15C12.5311 15 13.0478 14.8611 13.4999 14.6038M8.99994 4.9637L8.99994 4.1571C8.99994 3.37281 9.31601 2.62065 9.87862 2.06608C10.4412 1.51151 11.2043 1.19995 11.9999 1.19995C12.7956 1.19995 13.5587 1.51151 14.1213 2.06608C14.6839 2.62065 14.9999 3.37281 14.9999 4.1571L14.9999 11.2364"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        />
        <Path
          d="M4.79998 9.6001L4.79998 11.7334C4.79998 13.7137 5.55855 15.6129 6.90881 17.0132C8.25908 18.4134 10.0904 19.2001 12 19.2001C13.9095 19.2001 15.7409 18.4134 17.0912 17.0132C18.4414 15.6129 19.2 13.7137 19.2 11.7334L19.2 9.6001"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        />
        <Path
          d="M11.9999 19.2001L11.9999 22.8001"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        />
        <Path
          d="M14.25 22.8002L9.75 22.8002"
          stroke={color}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2"
        />
        <Path
          d="M2.77222 2.40003L21.4196 21.0474"
          stroke={color}
          strokeLinecap="round"
          strokeWidth="2"
        />
      </Svg>
    );
  }
);

export const ActiveTagIcon = ({ size = 10 }) => {
  return (
    <Svg fill="none" height={size} viewBox="0 0 10 10" width={size}>
      <Path
        d="M0 5C0 2.23858 2.23858 0 5 0C7.76142 0 10 2.23858 10 5C10 7.76142 7.76142 10 5 10C2.23858 10 0 7.76142 0 5Z"
        fill="#AFEBCE"
        fillOpacity="0.2"
      />
      <Circle cx="4.99995" cy="5.00001" fill="#20905A" r="2.77778" />
    </Svg>
  );
};

export const WarningIcon = React.memo(
  ({
    size = dimensions[6],
    color = colors.common.white,
  }: {
    size?: number;
    color?: string;
  }) => {
    return (
      <Svg fill="none" height={size} viewBox="0 0 24 24" width={size}>
        <Path
          d="M10.9245 3.11885C7.12894 9.14273 4.7877 13.4248 1.715 19.7027C1.25221 20.6482 1.94404 21.7499 2.99675 21.7499H21.2444C22.3088 21.7499 23.0002 20.6257 22.5163 19.6777C19.2559 13.2894 16.9235 9.048 13.3316 3.13907C12.785 2.23999 11.4854 2.22866 10.9245 3.11885Z"
          stroke={color}
          strokeWidth="1.6"
        />
        <Path
          d="M12.2715 13.95C12.2715 13.95 12.2715 10.0583 12.2715 9.14996"
          stroke={color}
          strokeLinecap="round"
          strokeWidth="1.6"
        />
        <Ellipse cx="12.2719" cy="17.3999" fill={color} rx="1.35" ry="1.35" />
      </Svg>
    );
  }
);

export const HoldFilledIcon = React.memo(() => {
  return (
    <Svg fill="none" height="40" viewBox="0 0 40 40" width="40">
      <Rect fill="#071C2C" height="40" rx="20" width="40" />
      <Path
        d="M16.625 28.9999H14.625C13.7966 28.9999 13.125 28.3284 13.125 27.4999V12.4999C13.125 11.6715 13.7966 10.9999 14.625 10.9999H16.625C17.4534 10.9999 18.125 11.6715 18.125 12.4999V27.4999C18.125 28.3284 17.4534 28.9999 16.625 28.9999Z"
        fill="#EBFFAF"
      />
      <Path
        d="M25.375 28.9999H23.375C22.5466 28.9999 21.875 28.3284 21.875 27.4999V12.4999C21.875 11.6715 22.5466 10.9999 23.375 10.9999H25.375C26.2034 10.9999 26.875 11.6715 26.875 12.4999V27.4999C26.875 28.3284 26.2034 28.9999 25.375 28.9999Z"
        fill="#EBFFAF"
      />
    </Svg>
  );
});
