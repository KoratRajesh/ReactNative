import { StyledText } from '@components';
import { colors } from '@foundation';
import { BottomSheetBackgroundProps } from '@gorhom/bottom-sheet';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { styles } from './styles';
// import styles from './styles';
const BG_COLOR = '#031D24';

type Props = {
  imageSource: string;
};
const UgcProfileSheet: React.FC<BottomSheetBackgroundProps & Props> = ({
  style,
  imageSource,
}) => {
  //#region styles
  const containerStyle = useMemo(() => [style], [style]);
  //#endregion

  // render
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        containerStyle,
        { backgroundColor: BG_COLOR, flexDirection: 'column', flex: 1 },
      ]}
    >
      <View>
        <Image
          source={imageSource}
          style={{
            aspectRatio: 1,
            width: '100%',
          }}
        />
        <View style={{ position: 'absolute', bottom: 0 }}>
          <LinearGradient
            end={[0, 1]}
            locations={[0, 0.4796, 0.7381, 0.9245]}
            start={[0, 0]}
            style={{ ...StyleSheet.absoluteFillObject }}
            colors={[
              'rgba(0, 0, 0, 0)',
              'rgba(3, 26, 32, 0.32)',
              'rgba(3, 28, 35, 0.9)',
              '#031D24',
            ]}
          />
          <Image
            source={
              'https://res.cloudinary.com/schmooze/image/upload/v1689060734/app-assets/ugc_fc_badge_rstznr.png'
            }
            style={{
              alignSelf: 'center',
              width: 102,
              height: 85,
              marginBottom: 8,
            }}
          />
          <View style={styles.titleView}>
            <Image
              source={require('@images/UGCFlow/blue-leaf.webp')}
              style={[styles.leaves, { transform: [{ scaleX: -1 }] }]}
            />
            <StyledText
              style={{ color: colors.white, marginBottom: 24 }}
              variant="h4"
            >
              Featured Creator
            </StyledText>
            <Image
              source={require('@images/UGCFlow/blue-leaf.webp')}
              style={styles.leaves}
            />
          </View>
          <StyledText
            style={{
              textAlign: 'center',
              paddingHorizontal: 20,
              color: colors.white,
              marginBottom: 8,
            }}
          >
            Dewanshi is creating memes for Schmooze as part of our creator
            program
          </StyledText>
        </View>
      </View>
      <View
        style={{
          paddingHorizontal: 16,
          paddingTop: 12,
          paddingBottom: 32,
          backgroundColor: BG_COLOR,
          bottom: 0,
          position: 'relative',
          gap: 8,
          flexDirection: 'row',
        }}
      >
        <>
          <View style={styles.metricCard}>
            <StyledText style={{ color: colors.white }} variant="h4">
              {9}
            </StyledText>
            <StyledText style={{ color: colors.white }} variant="c1-m">
              Live Memes
            </StyledText>
          </View>
          <View style={styles.metricCard}>
            <StyledText
              style={{ color: colors.white }}
              variant="h4"
            >{`999k`}</StyledText>
            <StyledText style={{ color: colors.white }} variant="c1-m">
              Right Swipes
            </StyledText>
          </View>
        </>
      </View>
    </Animated.View>
  );
};

export default UgcProfileSheet;
