package com.schmoozeapps.schmooze;

import android.content.ContentUris;
import android.content.Context;
import android.database.Cursor;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.net.Uri;
import android.provider.MediaStore;
import android.util.Base64;

import androidx.annotation.NonNull;

import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.module.annotations.ReactModule;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.face.Face;
import com.google.mlkit.vision.face.FaceDetection;
import com.google.mlkit.vision.face.FaceDetector;
import com.google.mlkit.vision.face.FaceDetectorOptions;
import android.graphics.Rect;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.*;
import java.util.concurrent.TimeUnit;
import com.facebook.react.bridge.WritableArray;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.bridge.Arguments;
import java.io.File;

@ReactModule(name = MobileFaceNetModule.NAME)
public class MobileFaceNetModule extends ReactContextBaseJavaModule {
    public static final String NAME = "MobileFaceNet";
    
    private MobileFaceNet mobileFaceNet;
    
    public MobileFaceNetModule(ReactApplicationContext reactContext) {
        super(reactContext);
        try {
            mobileFaceNet = new MobileFaceNet(reactContext.getAssets());
        } catch (IOException e) {
            e.printStackTrace();
        }
    }
    
    @Override
    @NonNull
    public String getName() {
        return NAME;
    }
    public static List<String> getTop500ImagePaths(Context context) {
        List<String> imagePaths = new ArrayList<>();
        Uri collection = MediaStore.Images.Media.EXTERNAL_CONTENT_URI;

        String[] projection = { MediaStore.Images.Media._ID };
        String sortOrder = MediaStore.Images.Media.DATE_MODIFIED + " DESC";

        try (Cursor cursor = context.getContentResolver().query(collection, projection, null, null, sortOrder)) {
            if (cursor != null) {
                int idColumn = cursor.getColumnIndexOrThrow(MediaStore.Images.Media._ID);
                int count = 0;
                while (cursor.moveToNext() && count < 500) {
                    long id = cursor.getLong(idColumn);
                    Uri uri = ContentUris.withAppendedId(collection, id);
                    imagePaths.add(uri.toString()); // Use uri.toString() instead of file path
                    count++;
                }
            } else {
                System.out.println("Cursor is null");
            }
        } catch (Exception e) {
            System.out.println("Error reading images: " + e.getMessage());
        }

        return imagePaths;
    }

    @ReactMethod
    public void compare(String bitmap1, String bitmap2, Promise promise) {
        try {
            System.out.println("Starting face comparison process...");

            // Load the input bitmap
            Bitmap bmp1 = getBitmapFromString(bitmap1);
            if (bmp1 == null) {
                promise.reject("INVALID_BITMAP", "Failed to decode first bitmap from string");
                return;
            }

            Bitmap face1 = detectAndCropFace(bmp1);
            String face1Local = saveBitmapToLocal(face1);
            if (face1 == null) {
                promise.reject("FACE_NOT_FOUND", "No face detected in the provided image");
                return;
            }

            if (mobileFaceNet == null) {
                promise.reject("MODEL_NOT_LOADED", "MobileFaceNet model not loaded");
                return;
            }

            System.out.println("Face detected in input image. Processing gallery images...");

            // Get gallery images
            List<String> imagePaths = getTop500ImagePaths(getReactApplicationContext());
            System.out.println("Found " + imagePaths.size() + " gallery images");

            WritableArray results = Arguments.createArray();


// Get number of threads based on available CPU cores
            int numThreads = Math.min(Runtime.getRuntime().availableProcessors(), 6);
            ExecutorService executor = Executors.newFixedThreadPool(numThreads);

            List<Future<WritableMap>> futures = new ArrayList<>();

            for (int i = 0; i < imagePaths.size(); i++) {
                final int index = i;
                final String imagePath = imagePaths.get(index);

                futures.add(executor.submit(() -> {
                    WritableMap faceResult = Arguments.createMap();
                    String galleryFaceLocal = "";

                    try {
                        // Load gallery image
                        Bitmap galleryBitmap = getBitmapFromString(imagePath);
                        if (galleryBitmap == null) {
                            faceResult.putString("similarity", "-1.0");
                        } else {
                            // Detect and crop face
                            Bitmap galleryFace = detectAndCropFace(galleryBitmap);
                            if (galleryFace == null) {
                                faceResult.putString("similarity", "-2.0");
                            } else {
                                galleryFaceLocal = saveBitmapToLocal(galleryFace);
                                float similarity = mobileFaceNet.compare(face1, galleryFace);
                                faceResult.putDouble("similarity", similarity);
                                System.out.println("Gallery image " + index + " similarity: " + similarity);
                                galleryFace.recycle();
                            }
                            galleryBitmap.recycle();
                        }
                    } catch (Exception e) {
                        System.err.println("Error processing gallery image " + index + ": " + e.getMessage());
                        faceResult.putString("similarity", "-69");
                    }

                    faceResult.putString("providedImage", face1Local);
                    faceResult.putString("galleryImage", galleryFaceLocal);
                    faceResult.putString("actualGalleryImage", imagePath);
                    System.out.println("galleryImage: " + faceResult.getString("galleryImage"));

                    return faceResult;
                }));
            }

// Collect results
            for (Future<WritableMap> future : futures) {
                try {
                    WritableMap faceResult = future.get(); // Blocks until task is done
                    results.pushMap(faceResult);
                } catch (Exception e) {
                    System.err.println("Error getting face result: " + e.getMessage());
                }
            }

            executor.shutdown();

            // Clean up input face bitmap
            if (face1 != bmp1) {
                face1.recycle();
            }
            bmp1.recycle();

            System.out.println("Face comparison completed. Processed " + results.size() + " images");
            promise.resolve(results);

        } catch (Exception e) {
            System.err.println("Comparison error: " + e.getMessage());
            e.printStackTrace();
            promise.reject("COMPARISON_ERROR", e.getMessage());
        }
    }
    private Bitmap detectAndCropFace(Bitmap bitmap) {
        if (bitmap == null) {
            return null;
        }

        try {
            // Configure face detection options
            FaceDetectorOptions options = new FaceDetectorOptions.Builder()
                    .setPerformanceMode(FaceDetectorOptions.PERFORMANCE_MODE_ACCURATE)
                    .setLandmarkMode(FaceDetectorOptions.LANDMARK_MODE_NONE)
                    .setClassificationMode(FaceDetectorOptions.CLASSIFICATION_MODE_NONE)
                    .setMinFaceSize(0.1f) // Minimum face size relative to image
                    .enableTracking()
                    .build();

            FaceDetector detector = FaceDetection.getClient(options);
            InputImage image = InputImage.fromBitmap(bitmap, 0);

            // Use CountDownLatch to wait for async face detection
            CountDownLatch latch = new CountDownLatch(1);
            final Bitmap[] resultBitmap = {null};

            detector.process(image)
                    .addOnSuccessListener(faces -> {
                        try {
                            resultBitmap[0] = processFaceDetectionResult(faces, bitmap);
                        } finally {
                            latch.countDown();
                        }
                    })
                    .addOnFailureListener(e -> {
                        System.err.println("Face detection failed: " + e.getMessage());
                        e.printStackTrace();
                        latch.countDown();
                    });

            // Wait for face detection to complete (with timeout)
            boolean completed = latch.await(5, TimeUnit.SECONDS);
            if (!completed) {
                System.err.println("Face detection timed out");
                return null;
            }

            return resultBitmap[0];

        } catch (Exception e) {
            System.err.println("Error in face detection: " + e.getMessage());
            e.printStackTrace();
            return null;
        }
    }

    private Bitmap processFaceDetectionResult(List<Face> faces, Bitmap originalBitmap) {
        if (faces.isEmpty()) {
            System.out.println("No faces detected in image");
            return null;
        }
        if (faces.size() > 1) {
            System.out.println("more than one face detected in image"+originalBitmap);
            return null;
        }

        // If multiple faces detected, use the largest one
        Face selectedFace = null;
        int maxArea = 0;

        for (Face face : faces) {
            Rect boundingBox = face.getBoundingBox();
            int area = boundingBox.width() * boundingBox.height();
            if (area > maxArea) {
                maxArea = area;
                selectedFace = face;
            }
        }

        if (selectedFace == null) {
            return null;
        }

        return cropFaceWithPadding(originalBitmap, selectedFace.getBoundingBox());
    }

    private Bitmap cropFaceWithPadding(Bitmap originalBitmap, Rect faceRect) {
        try {
            // Add padding around the face (20% on each side)
            float paddingRatio = 0.2f;
            int paddingX = (int) (faceRect.width() * paddingRatio);
            int paddingY = (int) (faceRect.height() * paddingRatio);

            // Calculate crop bounds with padding
            int left = Math.max(0, faceRect.left - paddingX);
            int top = Math.max(0, faceRect.top - paddingY);
            int right = Math.min(originalBitmap.getWidth(), faceRect.right + paddingX);
            int bottom = Math.min(originalBitmap.getHeight(), faceRect.bottom + paddingY);

            int width = right - left;
            int height = bottom - top;

            // Ensure we have valid dimensions
            if (width <= 0 || height <= 0) {
                System.err.println("Invalid crop dimensions");
                return null;
            }

            // Create square crop (face recognition models usually expect square images)
            int size = Math.min(width, height);
            int centerX = left + width / 2;
            int centerY = top + height / 2;

            int squareLeft = Math.max(0, centerX - size / 2);
            int squareTop = Math.max(0, centerY - size / 2);
            int squareRight = Math.min(originalBitmap.getWidth(), squareLeft + size);
            int squareBottom = Math.min(originalBitmap.getHeight(), squareTop + size);

            // Adjust if we hit image boundaries
            if (squareRight - squareLeft != squareBottom - squareTop) {
                int actualSize = Math.min(squareRight - squareLeft, squareBottom - squareTop);
                squareRight = squareLeft + actualSize;
                squareBottom = squareTop + actualSize;
            }

            // Crop the face region
            Bitmap croppedFace = Bitmap.createBitmap(
                    originalBitmap,
                    squareLeft,
                    squareTop,
                    squareRight - squareLeft,
                    squareBottom - squareTop
            );

            System.out.println("Face cropped successfully. Original: " +
                    originalBitmap.getWidth() + "x" + originalBitmap.getHeight() +
                    ", Cropped: " + croppedFace.getWidth() + "x" + croppedFace.getHeight());

            return croppedFace;

        } catch (Exception e) {
            System.err.println("Error cropping face: " + e.getMessage());
            e.printStackTrace();
            return null;
        }
    }

    private Bitmap tweakBitmapDimensions(Bitmap bitmap){
     return Bitmap.createScaledBitmap(bitmap, 112, 112, true);
    }
    private Bitmap getBitmapFromString(String encodedString) {
        try {
            if (encodedString.startsWith("data:image")) {
                String base64String = encodedString.substring(encodedString.indexOf(",") + 1);
                byte[] decodedBytes = Base64.decode(base64String, Base64.DEFAULT);
                Bitmap bitmap = BitmapFactory.decodeByteArray(decodedBytes, 0, decodedBytes.length);
                System.out.println("Decoded base64 bitmap: " + (bitmap != null ? bitmap.getWidth() + "x" + bitmap.getHeight() : "null"));
                return bitmap;
            } else if (encodedString.startsWith("file://") || encodedString.startsWith("content://")) {
                Context context = getReactApplicationContext();
                Uri uri = Uri.parse(encodedString);

                try (InputStream inputStream = context.getContentResolver().openInputStream(uri)) {
                    if (inputStream == null) {
                        System.err.println("Failed to open input stream for URI: " + encodedString);
                        return null;
                    }

                    // First, get bitmap dimensions without loading the full image
                    BitmapFactory.Options options = new BitmapFactory.Options();
                    options.inJustDecodeBounds = true;
                    BitmapFactory.decodeStream(inputStream, null, options);

                    // Close and reopen the stream
                    inputStream.close();
                    InputStream newInputStream = context.getContentResolver().openInputStream(uri);

                    // Calculate sample size to avoid memory issues
                    options.inJustDecodeBounds = false;
                    options.inSampleSize = calculateInSampleSize(options, 1024, 1024); // Max 1024x1024

                    Bitmap bitmap = BitmapFactory.decodeStream(newInputStream, null, options);
                    if (newInputStream != null) {
                        newInputStream.close();
                    }

                    System.out.println("Decoded URI bitmap: " + (bitmap != null ? bitmap.getWidth() + "x" + bitmap.getHeight() : "null"));
                    return bitmap;

                } catch (Exception e) {
                    System.err.println("Error loading bitmap from URI: " + e.getMessage());
                    e.printStackTrace();
                    return null;
                }
            } else {
                // Assume it's a direct base64 string
                byte[] decodedBytes = Base64.decode(encodedString, Base64.DEFAULT);
                Bitmap bitmap = BitmapFactory.decodeByteArray(decodedBytes, 0, decodedBytes.length);
                System.out.println("Decoded direct base64 bitmap: " + (bitmap != null ? bitmap.getWidth() + "x" + bitmap.getHeight() : "null"));
                return bitmap;
            }
        } catch (Exception e) {
            System.err.println("Error in getBitmapFromString: " + e.getMessage());
            e.printStackTrace();
            return null;
        }
    }
    private int calculateInSampleSize(BitmapFactory.Options options, int reqWidth, int reqHeight) {
        final int height = options.outHeight;
        final int width = options.outWidth;
        int inSampleSize = 1;

        if (height > reqHeight || width > reqWidth) {
            final int halfHeight = height / 2;
            final int halfWidth = width / 2;

            while ((halfHeight / inSampleSize) >= reqHeight && (halfWidth / inSampleSize) >= reqWidth) {
                inSampleSize *= 2;
            }
        }
        return inSampleSize;
    }

    /**
     * Saves a Bitmap to local storage and returns the file path
     * @param bitmap The bitmap to save
     * @param filename Optional filename (without extension). If null, generates a unique name
     * @return String path to the saved image file, or null if saving failed
     */
    private String saveBitmapToLocal(Bitmap bitmap, String filename) {
        if (bitmap == null) {
            System.err.println("Cannot save null bitmap");
            return "";
        }

        try {
            Context context = getReactApplicationContext();
            
            // Use internal storage directory for app-specific files
            File directory = new File(context.getFilesDir(), "face_images");
            if (!directory.exists()) {
                boolean created = directory.mkdirs();
                if (!created) {
                    System.err.println("Failed to create directory: " + directory.getAbsolutePath());
                    return null;
                }
            }

            // Generate filename if not provided
            if (filename == null || filename.trim().isEmpty()) {
                filename = "face_" + System.currentTimeMillis();
            }
            
            // Ensure filename doesn't have extension, we'll add .jpg
            if (filename.endsWith(".jpg") || filename.endsWith(".jpeg") || filename.endsWith(".png")) {
                filename = filename.substring(0, filename.lastIndexOf('.'));
            }

            File imageFile = new File(directory, filename + ".jpg");
            
            // Create FileOutputStream and save the bitmap
            try (java.io.FileOutputStream fos = new java.io.FileOutputStream(imageFile)) {
                boolean saved = bitmap.compress(Bitmap.CompressFormat.JPEG, 90, fos);
                if (!saved) {
                    System.err.println("Failed to compress and save bitmap");
                    return null;
                }
                fos.flush();
            }

            String filePath = imageFile.getAbsolutePath();
            System.out.println("Image saved successfully: " + filePath);
            return filePath;

        } catch (Exception e) {
            System.err.println("Error saving bitmap to local storage: " + e.getMessage());
            e.printStackTrace();
            return null;
        }
    }

    /**
     * Overloaded method to save bitmap with auto-generated filename
     */
    private String saveBitmapToLocal(Bitmap bitmap) {
        return saveBitmapToLocal(bitmap, null);
    }

    //optional


    @ReactMethod
    public void testFaceDetection(String imageString, Promise promise) {
        try {
            System.out.println("Testing face detection on single image...");

            Bitmap bitmap = getBitmapFromString(imageString);
            if (bitmap == null) {
                promise.reject("INVALID_BITMAP", "Failed to decode bitmap");
                return;
            }

            System.out.println("Loaded bitmap: " + bitmap.getWidth() + "x" + bitmap.getHeight() +
                    ", config: " + bitmap.getConfig());

            Bitmap face = detectAndCropFace(bitmap);

            Map<String, Object> result = new HashMap<>();
            result.put("originalWidth", bitmap.getWidth());
            result.put("originalHeight", bitmap.getHeight());
            result.put("faceDetected", face != null);

            if (face != null) {
                result.put("faceWidth", face.getWidth());
                result.put("faceHeight", face.getHeight());

                // Convert face to base64 for debugging
                ByteArrayOutputStream baos = new ByteArrayOutputStream();
                face.compress(Bitmap.CompressFormat.JPEG, 80, baos);
                byte[] byteArray = baos.toByteArray();
                String base64Face = Base64.encodeToString(byteArray, Base64.DEFAULT);
                result.put("faceImage", "data:image/jpeg;base64," + base64Face);

                face.recycle();
            }

            bitmap.recycle();
            promise.resolve(result);

        } catch (Exception e) {
            System.err.println("Test face detection error: " + e.getMessage());
            e.printStackTrace();
            promise.reject("TEST_ERROR", e.getMessage());
        }
    }
} 