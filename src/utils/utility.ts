import * as Crypto from 'expo-crypto';
import * as FileSystem from 'expo-file-system';

import { BotType, GenieMessageModelRaw } from '@api/v1/chat/send/types';
import { Dimensions, Image } from 'react-native';

import { Gender } from '@types';
// videoCache.js
import { PhotoData } from '@navigation/aiphotopicker/ScanPhotos';

// Helper function to generate a safe file name from a URL
const getFileNameFromUrl = (url) => {
  const urlParts = url.split('/');
  return urlParts[urlParts.length - 1] || 'video.mp4';
};
//maybe we can use this to cache the video instead of react-native-video-cache
export const convertToProxy = async (url: string) => {
  try {
    const fileName = getFileNameFromUrl(url);
    const localPath = `${FileSystem.cacheDirectory}${fileName}`;
    const fileInfo = await FileSystem.getInfoAsync(localPath);

    if (!fileInfo || !fileInfo.exists) {
      console.log(`Downloading video: ${url}`);
      await FileSystem.downloadAsync(url, localPath);
    } else {
      console.log(`Using cached video: ${localPath}`);
    }

    return localPath;
  } catch (error) {
    console.error('Error caching video:', error);
    return url; // Fallback to original URL if caching fails
  }
};

export const getMessageModel = (
  message: string,
  type: BotType,
  sender: number,
  parentMessageId: string,
  matchChatRoomId: string,
  createdChatRoomId: string,
  conversationId: string,
  otherUserId: number,
  retryCount?: number,
  sectionType?: string,
  media?: { image_url: string; image_caption: string }[]
) => {
  const messageWithModel: GenieMessageModelRaw = {
    message_id: Crypto.randomUUID(),
    message_type: type,
    created_at: Date.now(),
    updated_at: Date.now(),
    content: {
      header: '',
      media: media ? media : undefined,
      messages: [
        { text: message, sub_header: '', suggestion_id: sectionType || '' },
      ],
      section_type: sectionType,
    },
    sender: sender,
    parent_message_id: parentMessageId,
    match_chatroom_id: matchChatRoomId,
    chatroom_id: createdChatRoomId,
    conversation_id: conversationId,
    other_user_id: otherUserId,
    retry_count: retryCount || 0,
  };
  return messageWithModel;
};

export const cleanText = (input: string) => {
  return input.replace(/[^\p{L}\p{N}\p{Z}]/gu, '');
};
export default convertToProxy;
const monthNames = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function getQuarterFilter(date: Date, monthsBack: number): string {
  const targetDate = new Date(date);
  targetDate.setMonth(targetDate.getMonth() - monthsBack);
  return `${targetDate.getDate()} ${monthNames[targetDate.getMonth()]}`;
}

export function getPhotosWithFilters(photoData: PhotoData[]) {
  // Get unique years
  const yearFilters = [
    ...new Set(
      photoData
        .map((data) =>
          data.photoTimestamp
            ? new Date(parseInt(data.photoTimestamp)).getFullYear()
            : null
        )
        .filter((item): item is number => !!item)
    ),
  ].sort((a, b) => b - a);

  const result: { [year: string]: { [quarter: string]: PhotoData[] } } = {};
  const currentYear = new Date().getFullYear();

  // Initialize structure for each year
  yearFilters.forEach((year) => {
    const referenceDate = new Date();
    referenceDate.setFullYear(year);

    // Create dynamic quarter filters based on reference date
    const quarterFilters = {
      // Use "today" for current year, otherwise use the date
      [year === currentYear
        ? `today - ${getQuarterFilter(referenceDate, 3)}`
        : `${getQuarterFilter(referenceDate, 0)} - ${getQuarterFilter(
            referenceDate,
            3
          )}`]: [],
      [`${getQuarterFilter(referenceDate, 3)} - ${getQuarterFilter(
        referenceDate,
        6
      )}`]: [],
      [`${getQuarterFilter(referenceDate, 6)} - ${getQuarterFilter(
        referenceDate,
        9
      )}`]: [],
      [`${getQuarterFilter(referenceDate, 9)} - ${getQuarterFilter(
        referenceDate,
        12
      )}`]: [],
    };

    // Create year key (current year to previous year)
    const prevYear = year - 1;
    const yearKey = `${year} - ${prevYear}`;
    result[yearKey] = quarterFilters;
  });

  // Populate quarters with photo data
  photoData.forEach((photo) => {
    if (photo.photoTimestamp) {
      const photoDate = new Date(parseInt(photo.photoTimestamp));
      const photoYear = photoDate.getFullYear();

      // Find the correct year key
      const yearKey = Object.keys(result).find((key) => {
        const [startYear, endYear] = key.split(' - ').map(Number);
        return photoYear >= endYear && photoYear <= startYear;
      });

      if (yearKey) {
        // Use the year of the photo as the reference for quarter boundaries
        const referenceDate = new Date();
        referenceDate.setFullYear(photoYear);

        // Define quarter boundaries dynamically
        const threeMonthsAgo = new Date(referenceDate);
        threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

        const sixMonthsAgo = new Date(referenceDate);
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const nineMonthsAgo = new Date(referenceDate);
        nineMonthsAgo.setMonth(nineMonthsAgo.getMonth() - 9);

        const twelveMonthsAgo = new Date(referenceDate);
        twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

        let quarterKey: string;

        if (photoDate >= threeMonthsAgo) {
          quarterKey =
            photoYear === currentYear
              ? `today - ${getQuarterFilter(referenceDate, 3)}`
              : `${getQuarterFilter(referenceDate, 0)} - ${getQuarterFilter(
                  referenceDate,
                  3
                )}`;
        } else if (photoDate >= sixMonthsAgo) {
          quarterKey = `${getQuarterFilter(
            referenceDate,
            3
          )} - ${getQuarterFilter(referenceDate, 6)}`;
        } else if (photoDate >= nineMonthsAgo) {
          quarterKey = `${getQuarterFilter(
            referenceDate,
            6
          )} - ${getQuarterFilter(referenceDate, 9)}`;
        } else {
          quarterKey = `${getQuarterFilter(
            referenceDate,
            9
          )} - ${getQuarterFilter(referenceDate, 12)}`;
        }

        // Add photo to the appropriate quarter
        if (result[yearKey][quarterKey]) {
          result[yearKey][quarterKey].push(photo);
        } else {
          result[yearKey][quarterKey] = [photo];
        }
      }
    }
  });

  // Filter out empty quarters and years
  const finalResult = Object.entries(result).reduce((acc, [year, quarters]) => {
    const filteredQuarters = Object.entries(quarters).reduce(
      (quarterAcc, [quarter, photos]) => {
        if (photos.length > 0) {
          quarterAcc[quarter] = photos;
        }
        return quarterAcc;
      },
      {} as { [quarter: string]: PhotoData[] }
    );

    if (Object.keys(filteredQuarters).length > 0) {
      acc[year] = filteredQuarters;
    }
    return acc;
  }, {} as { [year: string]: { [quarter: string]: PhotoData[] } });

  return finalResult;
}
export async function getImageAutoHeightWithAspectRatio(
  uri: string,
  width: number = Dimensions.get('window').width
): Promise<number> {
  if (!uri || typeof uri !== 'string' || width <= 0) {
    console.warn(
      'Invalid input: URI must be a non-empty string and width must be positive'
    );
    return 0;
  }

  try {
    const { width: imageWidth, height: imageHeight } = await Image.getSize(uri);

    if (imageWidth <= 0 || imageHeight <= 0) {
      console.warn(
        'Invalid image dimensions: width and height must be positive'
      );
      return 0;
    }

    const imageAspectRatio = imageWidth / imageHeight;
    const calculatedHeight = width / imageAspectRatio;

    if (isNaN(calculatedHeight) || !isFinite(calculatedHeight)) {
      console.warn('Calculated height is invalid');
      return 0;
    }

    console.log(
      `Image aspect ratio: ${imageAspectRatio}, Calculated height: ${calculatedHeight}`
    );
    return calculatedHeight;
  } catch (error) {
    console.error('Failed to get image size:', error);
    return 0;
  }
}

export const getPronoun = (gender?: Gender) => {
  if (!gender) {
    return '';
  }
  return gender?.toLowerCase() == 'female'
    ? 'her'
    : gender?.toLowerCase() == 'male'
    ? 'him'
    : 'them';
};

function snakeToCamel(str: string): string {
  return str.replace(/_([a-z0-9])/g, (_, character) => character.toUpperCase());
}

export function convertKeysToCamel<T>(obj: T): unknown {
  if (Array.isArray(obj)) {
    return obj.map(convertKeysToCamel);
  } else if (obj !== null && typeof obj === 'object') {
    return Object.entries(obj).reduce((acc, [key, value]) => {
      const camelKey = snakeToCamel(key);
      acc[camelKey] = convertKeysToCamel(value);
      return acc;
    }, {} as Record<string, unknown>);
  }
  return obj;
}

function camelToSnake(str: string): string {
  return str.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

export function convertKeysToSnake<T>(obj: T): unknown {
  if (Array.isArray(obj)) {
    return obj.map(convertKeysToSnake);
  } else if (obj !== null && typeof obj === 'object') {
    return Object.entries(obj).reduce((acc, [key, value]) => {
      const snakeKey = camelToSnake(key);
      acc[snakeKey] = convertKeysToSnake(value);
      return acc;
    }, {} as Record<string, unknown>);
  }
  return obj;
}
// Format timestamp to "Expires on 3 Dec, 03:00 AM"
export const formatExpiryDate = (timestamp: number) => {
  const date = new Date(timestamp);

  // Get month (short format)
  const month = date.toLocaleDateString('en-US', {
    month: 'short',
    timeZone: 'Asia/Kolkata',
  });

  // Get day
  const day = date.toLocaleDateString('en-US', {
    day: 'numeric',
    timeZone: 'Asia/Kolkata',
  });

  // Get time in 12-hour format with AM/PM
  const time = date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'Asia/Kolkata',
  });

  return `Expires on ${day} ${month}, ${time}`;
};
