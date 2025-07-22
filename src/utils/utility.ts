// videoCache.js
import { PhotoData } from '@navigation/aiphotopicker/ScanPhotos';
import * as FileSystem from 'expo-file-system';
import { Dimensions, Image } from 'react-native';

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

    if (!fileInfo.exists) {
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
function getQuarterFilter(startMonth: number, subtract: number): string {
  return monthNames[(startMonth + 12 - subtract) % 12];
}

export function getPhototWithFilters(photoData: PhotoData[]) {
  // Get unique years from photo data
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
  ].sort((a, b) => b - a); // Sort years in descending order

  const result: { [year: string]: { [quarter: string]: PhotoData[] } } = {};

  // Initialize structure for each year
  yearFilters.forEach((year) => {
    const currentMonth = new Date().getMonth();
    const currentDate = new Date().getDate();

    // Create quarter filters for this year
    const quarterFilters = {
      [`Today - ${getQuarterFilter(currentMonth, 3)} ${currentDate}`]:
        [] as PhotoData[],
      [`${currentDate} ${getQuarterFilter(
        currentMonth,
        3
      )} - ${getQuarterFilter(currentMonth, 6)} ${currentDate}`]:
        [] as PhotoData[],
      [`${currentDate} ${getQuarterFilter(
        currentMonth,
        6
      )} - ${getQuarterFilter(currentMonth, 9)} ${currentDate}`]:
        [] as PhotoData[],
      [`${currentDate} ${getQuarterFilter(
        currentMonth,
        9
      )} - ${getQuarterFilter(currentMonth, 12)} ${currentDate}`]:
        [] as PhotoData[],
    };

    // Create year key (handle consecutive years)
    const prevYear = year - 1;
    // const yearKey = yearFilters.includes(prevYear)
    //   ? `${year} - ${prevYear}`
    //   : `${year}`;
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
        if (key.includes(' - ')) {
          const [startYear, endYear] = key.split(' - ').map(Number);
          return photoYear >= endYear && photoYear <= startYear;
        } else {
          return photoYear === parseInt(key);
        }
      });

      if (yearKey) {
        // Determine which quarter this photo belongs to
        const currentMonth = new Date().getMonth();
        const currentDate = new Date().getDate();

        let quarterKey: string;

        // Check if photo is from current quarter (last 3 months)
        const threeMonthsAgo = new Date();
        threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const nineMonthsAgo = new Date();
        nineMonthsAgo.setMonth(nineMonthsAgo.getMonth() - 9);

        const twelveMonthsAgo = new Date();
        twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

        if (photoDate >= threeMonthsAgo) {
          quarterKey = `Today - ${getQuarterFilter(
            currentMonth,
            3
          )} ${currentDate}`;
        } else if (photoDate >= sixMonthsAgo) {
          quarterKey = `${currentDate} ${getQuarterFilter(
            currentMonth,
            3
          )} - ${getQuarterFilter(currentMonth, 6)} ${currentDate}`;
        } else if (photoDate >= nineMonthsAgo) {
          quarterKey = `${currentDate} ${getQuarterFilter(
            currentMonth,
            6
          )} - ${getQuarterFilter(currentMonth, 9)} ${currentDate}`;
        } else {
          quarterKey = `${currentDate} ${getQuarterFilter(
            currentMonth,
            9
          )} - ${getQuarterFilter(currentMonth, 12)} ${currentDate}`;
        }

        // Add photo to the appropriate quarter
        if (result[yearKey][quarterKey]) {
          result[yearKey][quarterKey].push(photo);
        }
      }
    }
  });
  const finalResult = Object.entries(result).reduce((acc, [year, quarters]) => {
    const filteredQuarters = Object.entries(quarters).reduce(
      (quarterAcc, [quarter, photos]) => {
        if (photos.length > 0) {
          quarterAcc[quarter] = photos;
        }
        return quarterAcc;
      },
      {}
    );
    if (Object.keys(filteredQuarters).length > 0) {
      acc[year] = filteredQuarters;
    }
    return acc;
  }, {});
  return finalResult;
}
/*function getQuarterFilter(startMonth, subtract) {
  return monthNames[(startMonth + 1xx2 - subtract) % 12];
}

export function getPhototWithFilters(photoData: PhotoData[]) {
  const quarterFilters = {
    [`${'Today'} - ${getQuarterFilter(
      new Date().getMonth(),
      3
    )} ${new Date().getDate()}`]: [],
    [`${new Date().getDate()} ${getQuarterFilter(
      new Date().getMonth(),
      3
    )} - ${getQuarterFilter(
      new Date().getMonth(),
      6
    )} ${new Date().getDate()}`]: [],
    [`${new Date().getDate()} ${getQuarterFilter(
      new Date().getMonth(),
      6
    )} - ${getQuarterFilter(
      new Date().getMonth(),
      9
    )} ${new Date().getDate()}`]: [],
    [`${new Date().getDate()} ${getQuarterFilter(
      new Date().getMonth(),
      9
    )} - ${getQuarterFilter(
      new Date().getMonth(),
      12
    )} ${new Date().getDate()}`]: [],
  };
  const yearFilters = photoData
    .map((data) =>
      data.photoTimestamp
        ? new Date(parseInt(data.photoTimestamp)).getFullYear()
        : null
    )
    .filter((item) => !!item);
  const result = {};
  yearFilters.forEach((filter) => {
    result[
      `${filter}${yearFilters.includes(filter - 1) ? ' - ' + filter - 1 : ''}`
    ] = quarterFilters;
  });
  console.log('>>result', result);
}
*/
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
