//
//  ImageEmbeddingObjectBox.swift
//  Schmooze
//
//  Created by Ayush Singh on 6/26/25.
//

import ObjectBox

// objectbox: entity
//class ImageEmbedding {
//    public var id: Id = 0
//    public var name: String = ""
//    public var galleryImagePath: String = ""
//    public var photoTimestamp: Int64 = 0
//    
//    // objectbox: hnswIndex: dimensions=512, distanceType="dotProduct"
//    var embeddings: [Float]? = []
//    var createdAt: Date = Date.now
//    
//    init() {} // Used by ObjectBox
//    
//    init(id: Id = 0, name: String, galleryImagePath: String, photoTimestamp: Int64, embeddings: [Float]?, createdAt: Date) {
//        self.id = id
//        self.name = name
//        self.galleryImagePath = galleryImagePath
//        self.photoTimestamp = photoTimestamp
//        self.embeddings = embeddings
//        self.createdAt = createdAt
//    }
//}
