import React from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';

const ArrowDivider = React.memo(
  ({ width = 82, height = 4 }: { width?: number; height?: number }) => {
    return (
      <View style={{ height, width }}>
        <Svg
          fill="none"
          height={'100%'}
          preserveAspectRatio="none"
          viewBox="0 0 82 4"
          width={'100%'}
        >
          <Path
            d="M50.2446 1.60235C50.1845 1.60235 50.1157 1.57873 50.0641 1.53149L48.9185 1.08331C48.6471 0.947724 48.362 0.996001 48.3964 1.39754C48.4221 1.68098 48.2588 1.60235 48.0525 1.60235H42.2551C41.5709 1.60235 40.3946 1.60235 39.7105 1.60235H34.0208C33.8145 1.60235 33.6683 1.68097 33.6941 1.39753C33.7285 1.0078 33.4434 0.925132 33.1526 1.06077L32.0092 1.53149C31.9576 1.57873 31.8974 1.60235 31.8287 1.60235C28.9855 1.60235 7.70578 1.71976 1 2.0039C7.71997 2.26002 29.0013 2.40544 31.8459 2.40544C31.906 2.40544 31.9748 2.42906 32.0264 2.4763L33.1719 2.93703C33.4262 3.07267 33.7285 3.00182 33.6941 2.60028C33.6683 2.31684 33.8317 2.40544 34.038 2.40544H39.7277C40.4119 2.40544 41.5882 2.40544 42.2723 2.40544H48.0697C48.276 2.40544 48.4393 2.33704 48.4135 2.62048C48.3792 3.01021 48.6664 3.00485 48.9185 2.91442L50.0813 2.4763C50.1329 2.42906 50.193 2.40544 50.2618 2.40544C53.0974 2.40544 70.8726 2.40544 81 2.0039C70.8158 1.53149 53.102 1.60235 50.2446 1.60235Z"
            fill="url(#paint0_linear_54_109)"
          />
          <Defs>
            <LinearGradient
              gradientUnits="userSpaceOnUse"
              id="paint0_linear_54_109"
              x1={81.4785}
              x2={0.717375}
              y1={2.79146}
              y2={2.47177}
            >
              <Stop stopColor="#7DAECE" stopOpacity={0.58} />
              <Stop offset={0.256494} stopColor="#7DAECE" stopOpacity={0.44} />
              <Stop
                offset={0.501139}
                stopColor="#7DAECE"
                stopOpacity={0.944875}
              />
              <Stop offset={0.745031} stopColor="#7DAECE" stopOpacity={0.44} />
              <Stop offset={1} stopColor="#7DAECE" stopOpacity={0.6} />
            </LinearGradient>
          </Defs>
        </Svg>
      </View>
    );
  }
);

export default ArrowDivider;
