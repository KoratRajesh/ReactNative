import { InfoIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { View } from 'react-native';
import styles from './styles';
const header =
  'Once you activate Read Receipts in a chatroom, you’ll be able to see if (and when) that user has read your messages.';
const infoData = [
  "Don't worry - your matches won't know that you've turned on Read Receipts.",
  'Activating Read Receipts in a chatroom with a match counts as one use.',
  'If you attempt to activate Read Receipts, but your match has opted out of sharing their info, your Read Receipt will remain unused and saved for another chatroom.',
];
const ReadReceiptsInfoSheet = () => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.textWrapper}>
        <StyledText style={styles.header} variant="h4">
          How do Read Receipts work?
        </StyledText>
        <StyledText
          style={{ color: colors._newColors.typography.onyx }}
          variant="b1-m"
        >
          {header}
        </StyledText>
        <View style={styles.infoWrapper}>
          {infoData.map((item) => (
            <View key={item} style={styles.bulletWrapper}>
              <StyledText>{`\u2022`}</StyledText>
              <StyledText style={styles.bulletText}>{item}</StyledText>
            </View>
          ))}
        </View>
      </View>
      <View style={styles.tipWrapper}>
        <View style={styles.infoIcon}>
          <InfoIcon
            color={colors._newColors.greenShades.gShadesGreen_3}
            size={16}
          />
        </View>
        <StyledText style={styles.tooltipText} variant="b2-m">
          {'Users may opt out of Read Receipts by modifying their preferences'}
        </StyledText>
      </View>
    </View>
  );
};

export default ReadReceiptsInfoSheet;
