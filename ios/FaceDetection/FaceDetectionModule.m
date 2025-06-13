#import "FaceDetectionModule.h"
#import <React/RCTLog.h>
#import <React/RCTUtils.h>
#import <UIKit/UIKit.h>
#import <CoreImage/CoreImage.h>
#import <Vision/Vision.h>
#import <Accelerate/Accelerate.h>

// MediaPipe imports
#import "mediapipe/objc/MPPGraph.h"
#import "mediapipe/objc/MPPCameraInputSource.h"
#import "mediapipe/objc/MPPLayerRenderer.h"

@interface FaceDetectionModule()
@property (nonatomic, strong) MPPGraph* mediapipeGraph;
@property (nonatomic, assign) BOOL isInitialized;
@property (nonatomic, assign) float detectionConfidence;
@end

@implementation FaceDetectionModule

RCT_EXPORT_MODULE();

+ (BOOL)requiresMainQueueSetup {
    return YES;
}

- (instancetype)init {
    self = [super init];
    if (self) {
        _isInitialized = NO;
        _detectionConfidence = 0.5;
    }
    return self;
}

RCT_EXPORT_METHOD(initialize:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
    dispatch_async(dispatch_get_main_queue(), ^{
        @try {
            // Initialize MediaPipe graph
            NSString* graphPath = [[NSBundle mainBundle] pathForResource:@"face_detection_mobile_gpu"
                                                                  ofType:@"binaryproto"];
            
            if (!graphPath) {
                reject(@"INIT_ERROR", @"MediaPipe graph file not found", nil);
                return;
            }
            
            self.mediapipeGraph = [[MPPGraph alloc] initWithGraphPath:graphPath];
            
            // Configure graph inputs and outputs
            [self.mediapipeGraph addFrameOutputStream:@"output_video" outputPacketType:MPPPacketTypePixelBuffer];
            [self.mediapipeGraph addFrameOutputStream:@"face_detections" outputPacketType:MPPPacketTypeRaw];
            
            NSError* error;
            if (![self.mediapipeGraph startWithError:&error]) {
                reject(@"INIT_ERROR", [NSString stringWithFormat:@"Failed to start MediaPipe graph: %@", error.localizedDescription], error);
                return;
            }
            
            self.isInitialized = YES;
            resolve(@(YES));
        } @catch (NSException *exception) {
            reject(@"INIT_ERROR", [NSString stringWithFormat:@"Initialization failed: %@", exception.reason], nil);
        }
    });
}

RCT_EXPORT_METHOD(detectFaces:(NSString *)imagePath
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
    
    if (!self.isInitialized) {
        reject(@"NOT_INITIALIZED", @"Face detection module not initialized", nil);
        return;
    }
    
    dispatch_async(dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_DEFAULT, 0), ^{
        @try {
            UIImage* image = [self loadImageFromPath:imagePath];
            if (!image) {
                reject(@"IMAGE_ERROR", @"Failed to load image", nil);
                return;
            }
            
            // Convert UIImage to CVPixelBuffer
            CVPixelBufferRef pixelBuffer = [self pixelBufferFromImage:image];
            if (!pixelBuffer) {
                reject(@"CONVERSION_ERROR", @"Failed to convert image to pixel buffer", nil);
                return;
            }
            
            // Process with MediaPipe
            [self.mediapipeGraph sendPixelBuffer:pixelBuffer intoStream:@"input_video" packetType:MPPPacketTypePixelBuffer];
            
            // Wait for processing and get results
            NSArray* detections = [self getFaceDetectionsFromGraph];
            NSArray* faces = [self convertDetectionsToFaces:detections];
            
            NSDictionary* result = @{
                @"faces": faces,
                @"imageWidth": @(image.size.width),
                @"imageHeight": @(image.size.height)
            };
            
            CVPixelBufferRelease(pixelBuffer);
            resolve(result);
            
        } @catch (NSException *exception) {
            reject(@"DETECTION_ERROR", [NSString stringWithFormat:@"Face detection failed: %@", exception.reason], nil);
        }
    });
}

RCT_EXPORT_METHOD(compareFaces:(id)face1
                  face2:(id)face2
                  threshold:(double)threshold
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
    
    dispatch_async(dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_DEFAULT, 0), ^{
        @try {
            NSArray* embedding1;
            NSArray* embedding2;
            
            // Handle different input types (image path or embedding array)
            if ([face1 isKindOfClass:[NSString class]]) {
                embedding1 = [self extractEmbeddingFromImagePath:(NSString*)face1];
            } else if ([face1 isKindOfClass:[NSArray class]]) {
                embedding1 = (NSArray*)face1;
            } else {
                reject(@"INVALID_INPUT", @"Invalid face1 input type", nil);
                return;
            }
            
            if ([face2 isKindOfClass:[NSString class]]) {
                embedding2 = [self extractEmbeddingFromImagePath:(NSString*)face2];
            } else if ([face2 isKindOfClass:[NSArray class]]) {
                embedding2 = (NSArray*)face2;
            } else {
                reject(@"INVALID_INPUT", @"Invalid face2 input type", nil);
                return;
            }
            
            if (!embedding1 || !embedding2) {
                reject(@"EMBEDDING_ERROR", @"Failed to extract face embeddings", nil);
                return;
            }
            
            // Calculate cosine similarity
            double similarity = [self cosineSimilarity:embedding1 embedding2:embedding2];
            BOOL isMatch = similarity >= threshold;
            
            NSDictionary* result = @{
                @"similarity": @(similarity),
                @"isMatch": @(isMatch),
                @"threshold": @(threshold)
            };
            
            resolve(result);
            
        } @catch (NSException *exception) {
            reject(@"COMPARISON_ERROR", [NSString stringWithFormat:@"Face comparison failed: %@", exception.reason], nil);
        }
    });
}

RCT_EXPORT_METHOD(extractFaceEmbedding:(NSString *)imagePath
                  boundingBox:(NSDictionary *)boundingBox
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
    
    dispatch_async(dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_DEFAULT, 0), ^{
        @try {
            UIImage* image = [self loadImageFromPath:imagePath];
            if (!image) {
                reject(@"IMAGE_ERROR", @"Failed to load image", nil);
                return;
            }
            
            // Crop face region
            CGRect faceRect = CGRectMake(
                [boundingBox[@"x"] floatValue],
                [boundingBox[@"y"] floatValue],
                [boundingBox[@"width"] floatValue],
                [boundingBox[@"height"] floatValue]
            );
            
            UIImage* faceImage = [self cropImage:image toRect:faceRect];
            NSArray* embedding = [self extractFaceEmbeddingFromImage:faceImage];
            
            if (!embedding) {
                reject(@"EMBEDDING_ERROR", @"Failed to extract face embedding", nil);
                return;
            }
            
            resolve(embedding);
            
        } @catch (NSException *exception) {
            reject(@"EXTRACTION_ERROR", [NSString stringWithFormat:@"Face embedding extraction failed: %@", exception.reason], nil);
        }
    });
}

RCT_EXPORT_METHOD(detectAndExtractFaces:(NSString *)imagePath
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
    
    dispatch_async(dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_DEFAULT, 0), ^{
        @try {
            UIImage* image = [self loadImageFromPath:imagePath];
            if (!image) {
                reject(@"IMAGE_ERROR", @"Failed to load image", nil);
                return;
            }
            
            // Detect faces first
            CVPixelBufferRef pixelBuffer = [self pixelBufferFromImage:image];
            [self.mediapipeGraph sendPixelBuffer:pixelBuffer intoStream:@"input_video" packetType:MPPPacketTypePixelBuffer];
            
            NSArray* detections = [self getFaceDetectionsFromGraph];
            NSMutableArray* facesWithEmbeddings = [[NSMutableArray alloc] init];
            
            for (NSDictionary* detection in detections) {
                NSDictionary* boundingBox = detection[@"boundingBox"];
                CGRect faceRect = CGRectMake(
                    [boundingBox[@"x"] floatValue],
                    [boundingBox[@"y"] floatValue],
                    [boundingBox[@"width"] floatValue],
                    [boundingBox[@"height"] floatValue]
                );
                
                UIImage* faceImage = [self cropImage:image toRect:faceRect];
                NSArray* embedding = [self extractFaceEmbeddingFromImage:faceImage];
                
                NSMutableDictionary* faceWithEmbedding = [detection mutableCopy];
                if (embedding) {
                    faceWithEmbedding[@"embedding"] = embedding;
                }
                
                [facesWithEmbeddings addObject:faceWithEmbedding];
            }
            
            NSDictionary* result = @{
                @"faces": facesWithEmbeddings,
                @"imageWidth": @(image.size.width),
                @"imageHeight": @(image.size.height)
            };
            
            CVPixelBufferRelease(pixelBuffer);
            resolve(result);
            
        } @catch (NSException *exception) {
            reject(@"DETECTION_ERROR", [NSString stringWithFormat:@"Face detection and extraction failed: %@", exception.reason], nil);
        }
    });
}

RCT_EXPORT_METHOD(setDetectionConfidence:(double)confidence
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
    
    if (confidence < 0.0 || confidence > 1.0) {
        reject(@"INVALID_CONFIDENCE", @"Confidence must be between 0.0 and 1.0", nil);
        return;
    }
    
    self.detectionConfidence = confidence;
    resolve(nil);
}

RCT_EXPORT_METHOD(cleanup:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject) {
    
    dispatch_async(dispatch_get_main_queue(), ^{
        if (self.mediapipeGraph) {
            [self.mediapipeGraph cancel];
            self.mediapipeGraph = nil;
        }
        self.isInitialized = NO;
        resolve(nil);
    });
}

#pragma mark - Helper Methods

- (UIImage*)loadImageFromPath:(NSString*)imagePath {
    if ([imagePath hasPrefix:@"file://"]) {
        imagePath = [imagePath substringFromIndex:7];
    }
    return [UIImage imageWithContentsOfFile:imagePath];
}

- (CVPixelBufferRef)pixelBufferFromImage:(UIImage*)image {
    CGSize size = image.size;
    NSDictionary* attributes = @{
        (NSString*)kCVPixelBufferCGImageCompatibilityKey: @YES,
        (NSString*)kCVPixelBufferCGBitmapContextCompatibilityKey: @YES
    };
    
    CVPixelBufferRef pixelBuffer;
    CVReturn result = CVPixelBufferCreate(kCFAllocatorDefault,
                                         size.width, size.height,
                                         kCVPixelFormatType_32ARGB,
                                         (__bridge CFDictionaryRef)attributes,
                                         &pixelBuffer);
    
    if (result != kCVReturnSuccess) {
        return NULL;
    }
    
    CVPixelBufferLockBaseAddress(pixelBuffer, 0);
    void* pixelData = CVPixelBufferGetBaseAddress(pixelBuffer);
    
    CGColorSpaceRef rgbColorSpace = CGColorSpaceCreateDeviceRGB();
    CGContextRef context = CGBitmapContextCreate(pixelData,
                                               size.width, size.height,
                                               8, CVPixelBufferGetBytesPerRow(pixelBuffer),
                                               rgbColorSpace,
                                               kCGImageAlphaNoneSkipFirst);
    
    CGContextConcatCTM(context, CGAffineTransformMakeRotation(0));
    CGContextDrawImage(context, CGRectMake(0, 0, size.width, size.height), image.CGImage);
    
    CGColorSpaceRelease(rgbColorSpace);
    CGContextRelease(context);
    CVPixelBufferUnlockBaseAddress(pixelBuffer, 0);
    
    return pixelBuffer;
}

- (NSArray*)getFaceDetectionsFromGraph {
    // This would interface with MediaPipe's detection output
    // For now, returning mock data structure
    return @[];
}

- (NSArray*)convertDetectionsToFaces:(NSArray*)detections {
    NSMutableArray* faces = [[NSMutableArray alloc] init];
    
    for (id detection in detections) {
        // Convert MediaPipe detection to our face format
        NSDictionary* face = @{
            @"boundingBox": @{
                @"x": @(0),
                @"y": @(0),
                @"width": @(100),
                @"height": @(100)
            },
            @"landmarks": @[],
            @"confidence": @(0.8)
        };
        [faces addObject:face];
    }
    
    return faces;
}

- (UIImage*)cropImage:(UIImage*)image toRect:(CGRect)rect {
    CGImageRef imageRef = CGImageCreateWithImageInRect([image CGImage], rect);
    UIImage* croppedImage = [UIImage imageWithCGImage:imageRef];
    CGImageRelease(imageRef);
    return croppedImage;
}

- (NSArray*)extractFaceEmbeddingFromImage:(UIImage*)image {
    // This would use MediaPipe's face recognition model
    // For now, returning mock embedding
    NSMutableArray* embedding = [[NSMutableArray alloc] init];
    for (int i = 0; i < 128; i++) {
        [embedding addObject:@(arc4random_uniform(100) / 100.0)];
    }
    return embedding;
}

- (NSArray*)extractEmbeddingFromImagePath:(NSString*)imagePath {
    UIImage* image = [self loadImageFromPath:imagePath];
    if (!image) return nil;
    
    return [self extractFaceEmbeddingFromImage:image];
}

- (double)cosineSimilarity:(NSArray*)embedding1 embedding2:(NSArray*)embedding2 {
    if (embedding1.count != embedding2.count) {
        return 0.0;
    }
    
    double dotProduct = 0.0;
    double norm1 = 0.0;
    double norm2 = 0.0;
    
    for (NSUInteger i = 0; i < embedding1.count; i++) {
        double val1 = [embedding1[i] doubleValue];
        double val2 = [embedding2[i] doubleValue];
        
        dotProduct += val1 * val2;
        norm1 += val1 * val1;
        norm2 += val2 * val2;
    }
    
    if (norm1 == 0.0 || norm2 == 0.0) {
        return 0.0;
    }
    
    return dotProduct / (sqrt(norm1) * sqrt(norm2));
}

@end 