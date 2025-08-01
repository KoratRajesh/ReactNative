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
