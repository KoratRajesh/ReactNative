import { View } from 'react-native';
import { Svg, LinearGradient, Rect, Defs, Stop } from 'react-native-svg';
import styles from './styles';

const GradientBorderView = ({ children }) => {
  return (
    <View style={styles.container}>
      <Svg height="100%" style={styles.svgContainer} width="100%">
        {/* Define the gradient */}
        <Defs>
          <LinearGradient id="gradient" x1="0%" x2="100%" y1="0%" y2="100%">
            <Stop offset="0%" stopColor="#FF5733" stopOpacity="1" />
            <Stop offset="100%" stopColor="#FFC300" stopOpacity="1" />
          </LinearGradient>
        </Defs>

        {/* Use the gradient as a border */}
        <Rect
          fill="transparent"
          height="200"
          rx="20" // Rounded corners
          stroke="url(#gradient)"
          strokeWidth="10"
          width="200"
          x="0"
          y="0"
        />
      </Svg>
      {/* Transparent background with children */}
      <View>{children}</View>
    </View>
  );
};

export default GradientBorderView;
