import { StyledText } from '@components';
import { colors } from '@foundation';
import { BottomSheetBackgroundProps } from '@gorhom/bottom-sheet';
import FastImage from 'react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { styles } from './styles';
import type { Props } from './types';

// import styles from './styles';
const BG_COLOR = '#031D24';

const UgcProfileSheet: React.FC<BottomSheetBackgroundProps & Props> = ({
  style,
  imageSource,
  ugcData,
  matchName,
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
        <FastImage
          source={{ uri: imageSource }}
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
          <FastImage
            source={{ uri: ugcData.badgeUrl }}
            style={{
              alignSelf: 'center',
              width: 102,
              height: 85,
              marginBottom: 8,
            }}
          />
          <View style={styles.titleView}>
            <FastImage
              source={require('@images/UGCFlow/blue-leaf.webp')}
              style={[styles.leaves, { transform: [{ scaleX: -1 }] }]}
            />
            <StyledText
              variant="h4"
              style={{
                color: colors._newColors.common.white,
                marginBottom: 24,
              }}
            >
              Featured Creator
            </StyledText>
            <FastImage
              source={require('@images/UGCFlow/blue-leaf.webp')}
              style={styles.leaves}
            />
          </View>
          <StyledText
            style={{
              textAlign: 'center',
              paddingHorizontal: 20,
              color: colors._newColors.common.white,
              marginBottom: 8,
            }}
          >
            {matchName} is creating memes for Schmooze as part of our creator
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
            <StyledText
              style={{ color: colors._newColors.common.white }}
              variant="h4"
            >
              {ugcData.totalMemes}
            </StyledText>
            <StyledText
              style={{ color: colors._newColors.common.white }}
              variant="c1-m"
            >
              Memes
            </StyledText>
          </View>
          <View style={styles.metricCard}>
            <StyledText
              style={{ color: colors._newColors.common.white }}
              variant="h4"
            >
              {ugcData.rightSwipes}
            </StyledText>
            <StyledText
              style={{ color: colors._newColors.common.white }}
              variant="c1-m"
            >
              Right Swipes
            </StyledText>
          </View>
        </>
      </View>
    </Animated.View>
  );
};

export default UgcProfileSheet;
