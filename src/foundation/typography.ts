const GTMaruFont = {
  Regular: 'GT-Maru-Regular',
  Medium: 'GT-Maru-Medium',
  Bold: 'GT-Maru-Bold',
  Black: 'GT-Maru-Black',
} as const;

type GTMaruFontWeight = keyof typeof GTMaruFont;

interface Typeface {
  fontSize: number;
  fontFamily: typeof GTMaruFont;
  letterSpacing: number;
  lineHeight: number;
  paragraphSpacing: number;
}

const textVariants = {
  h1: {
    fontSize: 24,
    fontFamily: GTMaruFont.Bold,
    letterSpacing: 0,
    lineHeight: 26,
    paragraphSpacing: 12,
  },
  'h1-pro': {
    fontSize: 24,
    fontFamily: GTMaruFont.Black,
    letterSpacing: 0.4,
    lineHeight: 30,
    paragraphSpacing: 16,
  },
  h2: {
    fontSize: 20,
    fontFamily: GTMaruFont.Bold,
    letterSpacing: 0,
    lineHeight: 23,
    paragraphSpacing: 10,
  },
  'h2-pro': {
    fontSize: 20,
    fontFamily: GTMaruFont.Black,
    letterSpacing: 0.4,
    lineHeight: 25,
    paragraphSpacing: 10,
  },
  h3: {
    fontSize: 17,
    fontFamily: GTMaruFont.Bold,
    letterSpacing: 0,
    lineHeight: 22,
    paragraphSpacing: 10,
  },
  'h3-pro': {
    fontSize: 17,
    fontFamily: GTMaruFont.Black,
    letterSpacing: 0.4,
    lineHeight: 24,
    paragraphSpacing: 10,
  },
  h4: {
    fontSize: 14,
    fontFamily: GTMaruFont.Bold,
    letterSpacing: 0,
    lineHeight: 21,
    paragraphSpacing: 14,
  },
  'b-ultra': {
    fontSize: 17,
    fontFamily: GTMaruFont.Medium,
    letterSpacing: 0,
    lineHeight: 22,
    paragraphSpacing: 14,
  },
  'b1-m': {
    fontSize: 14,
    fontFamily: GTMaruFont.Medium,
    letterSpacing: 0,
    lineHeight: 19,
    paragraphSpacing: 14,
  },
  b1: {
    fontSize: 14,
    fontFamily: GTMaruFont.Regular,
    letterSpacing: 0,
    lineHeight: 19,
    paragraphSpacing: 14,
  },
  'b2-m': {
    fontSize: 12,
    fontFamily: GTMaruFont.Medium,
    letterSpacing: 0,
    lineHeight: 17,
    paragraphSpacing: 12,
  },
  b2: {
    fontSize: 12,
    fontFamily: GTMaruFont.Regular,
    letterSpacing: 0,
    lineHeight: 17,
    paragraphSpacing: 12,
  },
  'c1-m': {
    fontSize: 10,
    fontFamily: GTMaruFont.Medium,
    letterSpacing: 0,
    lineHeight: 14,
    paragraphSpacing: 10,
  },
  c1: {
    fontSize: 10,
    fontFamily: GTMaruFont.Regular,
    letterSpacing: 0,
    lineHeight: 14,
    paragraphSpacing: 10,
  },
  'c2-m': {
    fontSize: 8,
    fontFamily: GTMaruFont.Medium,
    letterSpacing: 0,
    lineHeight: 12,
    paragraphSpacing: 8,
  },
} as const;

export { textVariants, GTMaruFont, GTMaruFontWeight, Typeface };
