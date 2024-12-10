import { StyledText, TipsIcon } from '@components';
import { FlatList, View } from 'react-native';
import styles from './styles';

const WritingBioTipsSheet = () => {
  interface DataItem {
    info1: string;
    info2: string;
  }

  const data: DataItem[] = [
    {
      info1: 'Highlight your vibe: ',
      info2: 'What’s your energy like? No filters, just the real you.',
    },
    {
      info1: 'Own your quirks: ',
      info2:
        'Weird is wonderful here. Say something bold and start a debate maybe?',
    },
    {
      info1: 'Show what you’re into: ',
      info2:
        'Mention your favourite hobby, fandom, or latest obsession—it’s a great way to connect with like-minded people',
    },
    {
      info1: 'Start a fun conversation: ',
      info2:
        'Write something people can easily reply to, make them want to message you first ;)',
    },
    {
      info1: 'Skip the usual: ',
      info2:
        'Like "I love traveling and food". Think beyond the ordinary and tell them more about YOU.',
    },
  ];

  const renderItem = ({ item, index }: { item: DataItem; index: number }) => (
    <View style={styles.row}>
      <StyledText style={styles.index} variant="b2-m">
        {index + 1}.
      </StyledText>
      <StyledText style={styles.text}>
        <StyledText style={styles.info1} variant="b2-m">
          {item.info1}
        </StyledText>
        <StyledText style={styles.info2} variant="b2-m">
          {item.info2}
        </StyledText>
      </StyledText>
    </View>
  );

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <TipsIcon />
        <StyledText variant="h3">Writing a great Bio</StyledText>
      </View>
      <FlatList
        contentContainerStyle={styles.listWrapper}
        data={data}
        renderItem={renderItem}
      />
    </View>
  );
};

export default WritingBioTipsSheet;
