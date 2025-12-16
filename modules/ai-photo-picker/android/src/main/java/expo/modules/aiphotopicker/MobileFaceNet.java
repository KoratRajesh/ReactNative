package schmooze.modules.aiphotopicker;

import android.content.Context;
import android.content.res.AssetFileDescriptor;
import android.content.res.AssetManager;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.ColorMatrix;
import android.graphics.ColorMatrixColorFilter;
import android.graphics.Paint;
import android.graphics.RectF;
import android.os.Build;

import org.tensorflow.lite.Interpreter;
import org.tensorflow.lite.gpu.GpuDelegate;
import org.tensorflow.lite.Delegate;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.MappedByteBuffer;
import java.nio.channels.FileChannel;
import java.util.Date;
import java.util.List;
import java.util.Queue;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;

import io.objectbox.Box;
import io.objectbox.BoxStore;
import io.objectbox.annotation.VectorDistanceType;
import io.objectbox.query.ObjectWithScore;
import io.objectbox.query.Query;

public class MobileFaceNet {
    private static final String MODEL_FILE = "facenet_512.tflite";
    private static final String MODEL_URL = "https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/facenet_512.tflite";

    public static final int INPUT_IMAGE_SIZE = 160;
    private long lastProcessedId = -1; // Track highest database ID processed

    private final Interpreter interpreter;
    public Box<ImageEmbeddingsObjectBox> embeddingsBox;

    public MobileFaceNet(Context context) throws IOException {
        GpuDelegate gpuDelegate = new GpuDelegate();
        Interpreter.Options options = new Interpreter.Options();
        options.setNumThreads(4);
        options.setUseNNAPI(true);
        options.addDelegate(gpuDelegate);

        // Download model if not already downloaded, then load it
        try {
            File modelFile = downloadModelIfNeeded(context);
            interpreter = new Interpreter(loadModelFile(modelFile), options);
        } catch (Exception e) {
            System.err.println(">>Error downloading model: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException(e);
        }

        BoxStore boxStore = ObjectBox.get();
        if (boxStore != null) {
            embeddingsBox = boxStore.boxFor(ImageEmbeddingsObjectBox.class);
            System.out.println(">>MobileFaceNet constructor - ObjectBox initialized successfully: " + boxStore);
            System.out.println(">>MobileFaceNet constructor - EmbeddingsBox created: " + embeddingsBox);
        } else {
            System.err
                    .println(">>MobileFaceNet constructor - ObjectBox.get() returned null! ObjectBox not initialized.");
        }
        System.out.println(">>MobileFaceNet constructor completed with boxStore: " + boxStore);
    }

    /**
     * Downloads the TFLite model from the URL if it doesn't exist locally
     * 
     * @param context Android context to access file system
     * @return File object pointing to the downloaded model file
     * @throws IOException if download or file operations fail
     */
    public static File downloadModelIfNeeded(Context context) throws IOException {
        return downloadModelIfNeeded(context, false);
    }

    /**
     * Downloads the TFLite model from the URL
     * 
     * @param context       Android context to access file system
     * @param forceDownload If true, force download even if file exists
     * @return File object pointing to the downloaded model file
     * @throws IOException if download or file operations fail
     */
    public static File downloadModelIfNeeded(Context context, boolean forceDownload) throws IOException {
        File modelsDir = new File(context.getFilesDir(), "models");
        if (!modelsDir.exists()) {
            modelsDir.mkdirs();
        }

        File modelFile = new File(modelsDir, MODEL_FILE);

        // Check if model already exists and forceDownload is false
        if (!forceDownload && modelFile.exists() && modelFile.length() > 0) {
            System.out.println(">>Model file already exists: " + modelFile.getAbsolutePath());
            return modelFile;
        }

        // Delete existing file if forcing download
        if (forceDownload && modelFile.exists()) {
            System.out.println(">>Force download requested, deleting existing model file");
            modelFile.delete();
        }

        System.out.println(">>Downloading model from: " + MODEL_URL);
        downloadModel(context, modelFile);
        System.out.println(">>Model downloaded successfully to: " + modelFile.getAbsolutePath());

        return modelFile;
    }

    /**
     * Downloads the TFLite model from the specified URL
     * 
     * @param context         Android context
     * @param destinationFile File where the model will be saved
     * @throws IOException if download fails
     */
    private static void downloadModel(Context context, File destinationFile) throws IOException {
        HttpURLConnection connection = null;
        InputStream inputStream = null;
        FileOutputStream outputStream = null;

        try {
            URL url = new URL(MODEL_URL);
            connection = (HttpURLConnection) url.openConnection();
            connection.setConnectTimeout(30000); // 30 seconds
            connection.setReadTimeout(60000); // 60 seconds
            connection.setDoInput(true);
            connection.connect();

            // Check if connection was successful
            int responseCode = connection.getResponseCode();
            if (responseCode != HttpURLConnection.HTTP_OK) {
                throw new IOException("Failed to download model. HTTP response code: " + responseCode);
            }

            // Get input stream
            inputStream = connection.getInputStream();

            // Create output stream
            outputStream = new FileOutputStream(destinationFile);

            // Download the file
            byte[] buffer = new byte[8192];
            int bytesRead;
            long totalBytesRead = 0;
            long contentLength = connection.getContentLength();
            long lastProgressLogged = 0;
            long progressInterval = contentLength > 0 ? contentLength / 10 : 0;

            while ((bytesRead = inputStream.read(buffer)) != -1) {
                outputStream.write(buffer, 0, bytesRead);
                totalBytesRead += bytesRead;

                // Log progress for large files (every 10%)
                if (contentLength > 0 && progressInterval > 0 &&
                        (totalBytesRead - lastProgressLogged) >= progressInterval) {
                    int progress = (int) ((totalBytesRead * 100) / contentLength);
                    System.out.println(">>Download progress: " + progress + "%");
                    lastProgressLogged = totalBytesRead;
                }
            }

            outputStream.flush();
            System.out.println(">>Download completed. Total bytes: " + totalBytesRead);

        } catch (Exception e) {
            // Clean up partial file on error
            if (destinationFile.exists()) {
                destinationFile.delete();
            }
            throw new IOException("Error downloading model: " + e.getMessage(), e);
        } finally {
            // Close streams
            if (inputStream != null) {
                try {
                    inputStream.close();
                } catch (IOException e) {
                    System.err.println(">>Error closing input stream: " + e.getMessage());
                }
            }
            if (outputStream != null) {
                try {
                    outputStream.close();
                } catch (IOException e) {
                    System.err.println(">>Error closing output stream: " + e.getMessage());
                }
            }
            if (connection != null) {
                connection.disconnect();
            }
        }
    }

    /**
     * Loads the TFLite model file from the file system
     * 
     * @param modelFile File object pointing to the model file
     * @return MappedByteBuffer containing the model
     * @throws IOException if file operations fail
     */
    public static MappedByteBuffer loadModelFile(File modelFile) throws IOException {
        FileInputStream inputStream = new FileInputStream(modelFile);
        FileChannel fileChannel = inputStream.getChannel();
        long fileSize = modelFile.length();
        MappedByteBuffer buffer = fileChannel.map(FileChannel.MapMode.READ_ONLY, 0, fileSize);
        inputStream.close();
        return buffer;
    }

    public void storeEmbedding(String name, String galleryImagePath, float[] embedding,
            long timeTakenToProcessEachImage, long photoTimestamp) {
        storeEmbedding(name, galleryImagePath, embedding, timeTakenToProcessEachImage, photoTimestamp, 0.0f);
    }

    public void storeEmbedding(String name, String galleryImagePath, float[] embedding,
            long timeTakenToProcessEachImage, long photoTimestamp, float datingRankScore) {
        if (embeddingsBox == null) {
            System.err.println(
                    ">>storeEmbedding - embeddingsBox is null, cannot store embedding for: " + galleryImagePath);
            System.err.println(">>storeEmbedding - ObjectBox state: " + ObjectBox.get());
            return;
        }

        ImageEmbeddingsObjectBox embeddingEntity = new ImageEmbeddingsObjectBox();
        embeddingEntity.name = name;
        embeddingEntity.galleryImagePath = galleryImagePath;
        embeddingEntity.embeddings = embedding.clone();
        embeddingEntity.createdAt = new Date();
        embeddingEntity.timeTakenToProcessEachImage = timeTakenToProcessEachImage;
        embeddingEntity.photoTimestamp = photoTimestamp;
        embeddingEntity.datingRankScore = datingRankScore;
        try {
            embeddingsBox.put(embeddingEntity);
        } catch (Exception e) {
            System.err.println(">>storeEmbedding - Error storing embedding for: " + galleryImagePath);
            System.err.println(">>storeEmbedding - Exception: " + e.getMessage());
            e.printStackTrace();
        }

    }

    public List<ObjectWithScore<ImageEmbeddingsObjectBox>> getStoredEmbeddings(float[] embedding, double THERSHOLD) {
        if (embeddingsBox == null) {
            System.err.println(">>getStoredEmbeddings - embeddingsBox is null, cannot retrieve embeddings");
            System.err.println(">>getStoredEmbeddings - ObjectBox state: " + ObjectBox.get());
            return new ArrayList<>(); // Return empty list instead of null
        }

        List<ObjectWithScore<ImageEmbeddingsObjectBox>> scoredResults = null;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            scoredResults = embeddingsBox.query()
                    .nearestNeighbors(ImageEmbeddingsObjectBox_.embeddings, embedding, Integer.MAX_VALUE)
                    .build()
                    .findWithScores()
                    .stream()
                    .filter(result -> result.getScore() <= THERSHOLD)
                    .sorted((a, b) -> {
                        // Primary sort: Dating rank score (higher is better)
                        float rankDiff = Float.compare(b.get().datingRankScore, a.get().datingRankScore);
                        if (rankDiff != 0) {
                            return (int) rankDiff;
                        }
                        // Secondary sort: photoTimestamp (newer first)
                        return Long.compare(b.get().photoTimestamp, a.get().photoTimestamp);
                    })
                    .toList();
        } else {
            scoredResults = embeddingsBox.query()
                    .nearestNeighbors(ImageEmbeddingsObjectBox_.embeddings, embedding, Integer.MAX_VALUE)
                    .build()
                    .findWithScores()
                    .stream()
                    .filter(result -> result.getScore() <= THERSHOLD)
                    .sorted((a, b) -> {
                        // Primary sort: Dating rank score (higher is better)
                        float rankDiff = Float.compare(b.get().datingRankScore, a.get().datingRankScore);
                        if (rankDiff != 0) {
                            return (int) rankDiff;
                        }
                        // Secondary sort: photoTimestamp (newer first)
                        return Long.compare(b.get().photoTimestamp, a.get().photoTimestamp);
                    })
                    .collect(Collectors.toList());
        }

        return scoredResults;
    }

    /**
     * Gets newly stored embeddings (based on database ID) sorted by photoTimestamp
     * This ensures no newly stored photos are missed regardless of their timestamp
     */
    public List<ObjectWithScore<ImageEmbeddingsObjectBox>> getNewlyStoredEmbeddings(float[] embedding,
            double THERSHOLD) {
        if (embeddingsBox == null) {
            System.err.println(">>getNewlyStoredEmbeddings - embeddingsBox is null, cannot retrieve embeddings");
            System.err.println(">>getNewlyStoredEmbeddings - ObjectBox state: " + ObjectBox.get());
            return new ArrayList<>();
        }

        if (lastProcessedId == -1) {
            // First call - get all results and track the highest ID
            List<ObjectWithScore<ImageEmbeddingsObjectBox>> allResults = getStoredEmbeddings(embedding, THERSHOLD);
            if (!allResults.isEmpty()) {
                // Find the highest ID to track
                long maxId = allResults.stream()
                        .mapToLong(result -> result.get().id)
                        .max()
                        .orElse(-1);
                lastProcessedId = maxId;
                System.out.println(">>getNewlyStoredEmbeddings - First call, tracked highest ID: " + lastProcessedId);
            }
            return allResults; // Already sorted by dating rank score and photoTimestamp in getStoredEmbeddings
        }

        // Get only newly stored embeddings (ID > lastProcessedId)
        List<ObjectWithScore<ImageEmbeddingsObjectBox>> newResults = null;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            newResults = embeddingsBox.query()
                    .greater(ImageEmbeddingsObjectBox_.id, lastProcessedId)
                    .nearestNeighbors(ImageEmbeddingsObjectBox_.embeddings, embedding, Integer.MAX_VALUE)
                    .build()
                    .findWithScores()
                    .stream()
                    .filter(result -> result.getScore() <= THERSHOLD)
                    .sorted((a, b) -> {
                        // Primary sort: Dating rank score (higher is better)
                        float rankDiff = Float.compare(b.get().datingRankScore, a.get().datingRankScore);
                        if (rankDiff != 0) {
                            return (int) rankDiff;
                        }
                        // Secondary sort: photoTimestamp (newer first)
                        return Long.compare(b.get().photoTimestamp, a.get().photoTimestamp);
                    })
                    .toList();
        } else {
            newResults = embeddingsBox.query()
                    .greater(ImageEmbeddingsObjectBox_.id, lastProcessedId)
                    .nearestNeighbors(ImageEmbeddingsObjectBox_.embeddings, embedding, Integer.MAX_VALUE)
                    .build()
                    .findWithScores()
                    .stream()
                    .filter(result -> result.getScore() <= THERSHOLD)
                    .sorted((a, b) -> {
                        // Primary sort: Dating rank score (higher is better)
                        float rankDiff = Float.compare(b.get().datingRankScore, a.get().datingRankScore);
                        if (rankDiff != 0) {
                            return (int) rankDiff;
                        }
                        // Secondary sort: photoTimestamp (newer first)
                        return Long.compare(b.get().photoTimestamp, a.get().photoTimestamp);
                    })
                    .collect(Collectors.toList());
        }

        // Update tracking to highest ID from this batch
        if (!newResults.isEmpty()) {
            long maxId = newResults.stream()
                    .mapToLong(result -> result.get().id)
                    .max()
                    .orElse(lastProcessedId);
            lastProcessedId = maxId;
            System.out.println(">>getNewlyStoredEmbeddings - Found " + newResults.size() +
                    " new matches, updated lastProcessedId to: " + lastProcessedId);
        }

        return newResults;
    }

    /**
     * Resets the ID tracking for fresh start
     */
    public void resetProcessingTracking() {
        System.out.println(">>resetProcessingTracking - Resetting lastProcessedId");
        lastProcessedId = -1;
    }

    public void removeEmbeddings() {
        if (embeddingsBox != null) {
            System.out.println(">>removeEmbeddings - removing all embeddings");
            embeddingsBox.removeAll();
            resetProcessingTracking(); // Reset tracking when removing all embeddings
        } else {
            System.err.println(">>removeEmbeddings - embeddingsBox is null, cannot remove embeddings");
            System.err.println(">>removeEmbeddings - ObjectBox state: " + ObjectBox.get());
        }
    }

    public float getSimilarityScore(float[] embedding1, float[] embedding2) {
        if (embedding1 == null || embedding2 == null || embedding1.length != embedding2.length) {
            return 0.0f;
        }

        float dotProduct = 0.0f;
        for (int i = 0; i < embedding1.length; i++) {
            dotProduct += embedding1[i] * embedding2[i];
        }

        return dotProduct;
    }

    public float[] getEmbeddings(Bitmap bitmap) {
        long startTime = System.currentTimeMillis();
        Bitmap scaledBitmap = Bitmap.createScaledBitmap(bitmap, INPUT_IMAGE_SIZE, INPUT_IMAGE_SIZE, true);

        float[][][][] dataset = new float[1][INPUT_IMAGE_SIZE][INPUT_IMAGE_SIZE][3];
        dataset[0] = normalizeImage(scaledBitmap);

        float[][] embedding = new float[1][512];
        interpreter.run(dataset, embedding);
        long endTime = System.currentTimeMillis();
        System.out.println("getEmbeddings time: " + (endTime - startTime) + "ms");
        l2Normalize(embedding, 1e-10);

        return embedding[0];
    }

    /*
     * public float[] getEmbeddings(Bitmap bitmap1, Bitmap bitmap2) {
     * 
     * Bitmap bitmapScale1 = Bitmap.createScaledBitmap(bitmap1, INPUT_IMAGE_SIZE,
     * INPUT_IMAGE_SIZE, true);
     * Bitmap bitmapScale2 = Bitmap.createScaledBitmap(bitmap2, INPUT_IMAGE_SIZE,
     * INPUT_IMAGE_SIZE, true);
     * float[][][][] datasets = getTwoImageDatasets(bitmapScale1, bitmapScale2);
     * float[][] embeddings = new float[2][512];
     * interpreter.run(datasets, embeddings);
     * l2Normalize(embeddings, 1e-10);
     * 
     * return embeddings[0];
     * }
     */
    public static void l2Normalize(float[][] embeddings, double epsilon) {
        for (int i = 0; i < embeddings.length; i++) {
            double squareSum = 0;
            for (int j = 0; j < embeddings[i].length; j++) {
                squareSum += embeddings[i][j] * embeddings[i][j];
            }
            double norm = Math.sqrt(Math.max(squareSum, epsilon));
            for (int j = 0; j < embeddings[i].length; j++) {
                embeddings[i][j] = (float) (embeddings[i][j] / norm);
            }
        }
    }

    /*
     * private float[][][][] getTwoImageDatasets(Bitmap bitmap1, Bitmap bitmap2) {
     * Bitmap[] bitmaps = {bitmap1, bitmap2};
     * 
     * int[] ddims = {bitmaps.length, INPUT_IMAGE_SIZE, INPUT_IMAGE_SIZE, 3};
     * float[][][][] datasets = new float[ddims[0]][ddims[1]][ddims[2]][ddims[3]];
     * 
     * for (int i = 0; i < ddims[0]; i++) {
     * Bitmap bitmap = bitmaps[i];
     * datasets[i] = normalizeImage(bitmap);
     * }
     * return datasets;
     * }
     */

    public static float[][][] normalizeImage(Bitmap bitmap) {
        int h = bitmap.getHeight();
        int w = bitmap.getWidth();
        float[][][] floatValues = new float[h][w][3];

        // FaceNet-512 normalization parameters
        float imageMean = 127.5f;
        float imageStd = 128.0f;

        int[] pixels = new int[h * w];
        bitmap.getPixels(pixels, 0, bitmap.getWidth(), 0, 0, w, h);

        for (int i = 0; i < h; i++) {
            for (int j = 0; j < w; j++) {
                final int val = pixels[i * w + j];
                float r = (((val >> 16) & 0xFF) - imageMean) / imageStd;
                float g = (((val >> 8) & 0xFF) - imageMean) / imageStd;
                float b = ((val & 0xFF) - imageMean) / imageStd;
                floatValues[i][j] = new float[] { r, g, b };
            }
        }
        return floatValues;
    }

    // Cleanup method
    public void close() {
        if (interpreter != null) {
            interpreter.close();
        }
    }
}