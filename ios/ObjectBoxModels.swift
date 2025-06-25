import Foundation
import ObjectBox

// MARK: - FaceEmbedding Entity
@Entity
class FaceEmbedding {
    @Id var id: EntityId = 0
    var imagePath: String = ""
    var facePath: String = ""
    var embeddings: [Float] = []
    var createdAt: Date = Date()
    var imageWidth: Int32 = 0
    var imageHeight: Int32 = 0
    var modificationDate: Date = Date()
    var localIdentifier: String = ""
    
    // Photo quality metrics
    var totalScore: Int32 = 0
    var faceDetected: Int32 = 0
    var faceSize: Int32 = 0
    var faceCentering: Int32 = 0
    var brightness: Int32 = 0
    var sharpness: Int32 = 0
    
    convenience init(imagePath: String, facePath: String, embeddings: [Float], 
                    imageWidth: Int32, imageHeight: Int32, modificationDate: Date,
                    localIdentifier: String, photoQuality: [String: Any]) {
        self.init()
        self.imagePath = imagePath
        self.facePath = facePath
        
        self.embeddings = embeddings
        self.imageWidth = imageWidth
        self.imageHeight = imageHeight
        self.modificationDate = modificationDate
        self.localIdentifier = localIdentifier
        
        // Extract photo quality metrics
        self.totalScore = Int32(photoQuality["totalScore"] as? Int ?? 0)
        self.faceDetected = Int32(photoQuality["faceDetected"] as? Int ?? 0)
        self.faceSize = Int32(photoQuality["faceSize"] as? Int ?? 0)
        self.faceCentering = Int32(photoQuality["faceCentering"] as? Int ?? 0)
        self.brightness = Int32(photoQuality["brightness"] as? Int ?? 0)
        self.sharpness = Int32(photoQuality["sharpness"] as? Int ?? 0)
    }
}

// MARK: - ObjectBox Database Manager
class ObjectBoxManager{
    static let shared = ObjectBoxManager()
    
    private var store: Store?
    private var faceEmbeddingBox: Box<FaceEmbedding>?
    
    private init() {
        setupObjectBox()
    }
    
    private func setupObjectBox() {
        do {
            // Get documents directory
            let documentsDirectory = FileManager.default.urls(for: .documentDirectory, 
                                                            in: .userDomainMask).first!
            let objectBoxDirectory = documentsDirectory.appendingPathComponent("ObjectBox")
            
            // Create ObjectBox store
            self.store = try Store(directoryPath: objectBoxDirectory.path)
            self.faceEmbeddingBox = store?.box(for: FaceEmbedding.self)
            
            print("ObjectBox initialized successfully at: \(objectBoxDirectory.path)")
            
        } catch {
            print("Failed to initialize ObjectBox: \(error)")
        }
    }
    
    // MARK: - Database Operations
    
    func saveFaceEmbedding(_ faceEmbedding: FaceEmbedding) -> Bool {
        guard let box = faceEmbeddingBox else { return false }
        
        do {
            try box.put(faceEmbedding)
            return true
        } catch {
            print("Failed to save face embedding: \(error)")
            return false
        }
    }
  func getNearestNeighbors(_ embedding: [Float]) -> FaceEmbedding? {
   
  }
    
    func getAllFaceEmbeddings() -> [FaceEmbedding] {
        guard let box = faceEmbeddingBox else { return [] }
        
        do {
            return try box.all()
        } catch {
            print("Failed to fetch face embeddings: \(error)")
            return []
        }
    }
    
    func getFaceEmbeddingByImagePath(_ imagePath: String) -> FaceEmbedding? {
        guard let box = faceEmbeddingBox else { return nil }
        
        do {
            let query = try box.query {
                FaceEmbedding.imagePath.equals(imagePath)
            }.build()
            
            return try query.findFirst()
        } catch {
            print("Failed to find face embedding by image path: \(error)")
            return nil
        }
    }
    
    func getFaceEmbeddingByLocalIdentifier(_ localIdentifier: String) -> FaceEmbedding? {
        guard let box = faceEmbeddingBox else { return nil }
        
        do {
            let query = try box.query {
                FaceEmbedding.localIdentifier.equals(localIdentifier)
            }.build()
            
            return try query.findFirst()
        } catch {
            print("Failed to find face embedding by local identifier: \(error)")
            return nil
        }
    }
    
    func deleteFaceEmbedding(_ faceEmbedding: FaceEmbedding) -> Bool {
        guard let box = faceEmbeddingBox else { return false }
        
        do {
            try box.remove(faceEmbedding)
            return true
        } catch {
            print("Failed to delete face embedding: \(error)")
            return false
        }
    }
    
    func deleteAllFaceEmbeddings() -> Bool {
        guard let box = faceEmbeddingBox else { return false }
        
        do {
            try box.removeAll()
            return true
        } catch {
            print("Failed to delete all face embeddings: \(error)")
            return false
        }
    }
    
    func getFaceEmbeddingsCount() -> Int {
        guard let box = faceEmbeddingBox else { return 0 }
        
        do {
            return try Int(box.count())
        } catch {
            print("Failed to get face embeddings count: \(error)")
            return 0
        }
    }
} 
