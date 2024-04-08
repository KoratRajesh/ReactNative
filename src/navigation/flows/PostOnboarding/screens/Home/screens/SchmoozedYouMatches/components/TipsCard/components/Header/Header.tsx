import { DashedLine, StyledText } from '@components';
import { colors } from '@foundation';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';

const Header = () => {
  return (
    <View style={styles.wrapper}>
      <StyledText variant="h4">Get the most out of Schmooze</StyledText>
      <View style={{ position: 'absolute', bottom: '50%', left: '10%' }}>
        <DashedLine
          axis="horizontal"
          dashColor={colors.dividerColor}
          style={{ maxWidth: 180 }}
        />
      </View>
      <View>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
          }}
        >
          <View style={styles.itemWrapper}>
            <View style={styles.iconWrapper}>
              <FastImage
                source={require('@images/schmoozed-you-matches-screen/verified-disabled-icon.webp')}
                style={styles.icon}
              />
            </View>
            <StyledText style={styles.text} variant="c1-m">
              {`Verify\nProfile`}
            </StyledText>
          </View>
          <View style={styles.itemWrapper}>
            <View style={styles.iconWrapper}>
              <FastImage
                source={require('@images/schmoozed-you-matches-screen/verified-disabled-icon.webp')}
                style={styles.icon}
              />
            </View>
            <StyledText style={styles.text} variant="c1-m">
              {`Complete\nProfile`}
            </StyledText>
          </View>
          <View style={styles.itemWrapper}>
            <View style={styles.iconWrapper}>
              <FastImage
                source={require('@images/schmoozed-you-matches-screen/verified-disabled-icon.webp')}
                style={styles.icon}
              />
            </View>
            <StyledText style={styles.text} variant="c1-m">
              {`Premium\nuser`}
            </StyledText>
          </View>
        </View>
      </View>
    </View>
  );
};

export default Header;
