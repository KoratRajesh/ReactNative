package com.schmoozeapps.schmooze;
import com.google.mlkit.vision.common.InputImage;
import com.google.mlkit.vision.face.Face;
import com.google.mlkit.vision.face.FaceDetection;
import com.google.mlkit.vision.face.FaceDetector;
import com.google.mlkit.vision.face.FaceDetectorOptions;

import android.graphics.Bitmap;
import android.graphics.Rect;
import java.util.List;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
public class FaceCropper {
    public Bitmap detectAndCropFace(Bitmap bitmap) {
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

}
