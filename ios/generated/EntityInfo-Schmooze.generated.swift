// Generated using the ObjectBox Swift Generator — https://objectbox.io
// DO NOT EDIT

// swiftlint:disable all
import ObjectBox
import Foundation

// MARK: - Entity metadata

extension ImageEmbedding: ObjectBox.Entity {}

extension ImageEmbedding: ObjectBox.__EntityRelatable {
    internal typealias EntityType = ImageEmbedding

    internal var _id: EntityId<ImageEmbedding> {
        return EntityId<ImageEmbedding>(self.id.value)
    }
}

extension ImageEmbedding: ObjectBox.EntityInspectable {
    internal typealias EntityBindingType = ImageEmbeddingBinding

    /// Generated metadata used by ObjectBox to persist the entity.
    internal static let entityInfo = ObjectBox.EntityInfo(name: "ImageEmbedding", id: 1)

    internal static let entityBinding = EntityBindingType()

    fileprivate static func buildEntity(modelBuilder: ObjectBox.ModelBuilder) throws {
        let entityBuilder = try modelBuilder.entityBuilder(for: ImageEmbedding.self, id: 1, uid: 6104801715135556352)
        try entityBuilder.addProperty(name: "id", type: PropertyType.long, flags: [.id], id: 1, uid: 4599184384934883328)
        try entityBuilder.addProperty(name: "name", type: PropertyType.string, id: 2, uid: 8576977897140435712)
        try entityBuilder.addProperty(name: "galleryFacePath", type: PropertyType.string, id: 3, uid: 6093534050048012032)
        try entityBuilder.addProperty(name: "galleryImagePath", type: PropertyType.string, id: 4, uid: 6327014885590235904)
        try entityBuilder.addProperty(name: "providedImagePath", type: PropertyType.string, id: 5, uid: 6035193522446120704)
        try entityBuilder.addProperty(name: "providedFacePath", type: PropertyType.string, id: 6, uid: 347170846624222976)
        try entityBuilder.addProperty(name: "embeddings", type: PropertyType.floatVector, flags: [.indexed], id: 7, uid: 6566321252323989504, indexId: 1, indexUid: 2239386923453451264)
            .hnswParams(dimensions: 512, neighborsPerNode: nil, indexingSearchCount: nil, flags: nil, distanceType: HnswDistanceType.cosine, reparationBacklinkProbability: nil, vectorCacheHintSizeKB: nil)
        try entityBuilder.addProperty(name: "createdAt", type: PropertyType.date, id: 8, uid: 2435400645536025344)

        try entityBuilder.lastProperty(id: 8, uid: 2435400645536025344)
    }
}

extension ImageEmbedding {
    /// Generated entity property information.
    ///
    /// You may want to use this in queries to specify fetch conditions, for example:
    ///
    ///     box.query { ImageEmbedding.id == myId }
    internal static var id: Property<ImageEmbedding, Id, Id> { return Property<ImageEmbedding, Id, Id>(propertyId: 1, isPrimaryKey: true) }
    /// Generated entity property information.
    ///
    /// You may want to use this in queries to specify fetch conditions, for example:
    ///
    ///     box.query { ImageEmbedding.name.startsWith("X") }
    internal static var name: Property<ImageEmbedding, String, Void> { return Property<ImageEmbedding, String, Void>(propertyId: 2, isPrimaryKey: false) }
    /// Generated entity property information.
    ///
    /// You may want to use this in queries to specify fetch conditions, for example:
    ///
    ///     box.query { ImageEmbedding.galleryFacePath.startsWith("X") }
    internal static var galleryFacePath: Property<ImageEmbedding, String, Void> { return Property<ImageEmbedding, String, Void>(propertyId: 3, isPrimaryKey: false) }
    /// Generated entity property information.
    ///
    /// You may want to use this in queries to specify fetch conditions, for example:
    ///
    ///     box.query { ImageEmbedding.galleryImagePath.startsWith("X") }
    internal static var galleryImagePath: Property<ImageEmbedding, String, Void> { return Property<ImageEmbedding, String, Void>(propertyId: 4, isPrimaryKey: false) }
    /// Generated entity property information.
    ///
    /// You may want to use this in queries to specify fetch conditions, for example:
    ///
    ///     box.query { ImageEmbedding.providedImagePath.startsWith("X") }
    internal static var providedImagePath: Property<ImageEmbedding, String, Void> { return Property<ImageEmbedding, String, Void>(propertyId: 5, isPrimaryKey: false) }
    /// Generated entity property information.
    ///
    /// You may want to use this in queries to specify fetch conditions, for example:
    ///
    ///     box.query { ImageEmbedding.providedFacePath.startsWith("X") }
    internal static var providedFacePath: Property<ImageEmbedding, String, Void> { return Property<ImageEmbedding, String, Void>(propertyId: 6, isPrimaryKey: false) }
    /// Generated entity property information.
    ///
    /// You may want to use this in queries to specify fetch conditions, for example:
    ///
    ///     box.query { ImageEmbedding.embeddings.isNotNil() }
    internal static var embeddings: Property<ImageEmbedding, HnswIndexPropertyType, Void> { return Property<ImageEmbedding, HnswIndexPropertyType, Void>(propertyId: 7, isPrimaryKey: false) }
    /// Generated entity property information.
    ///
    /// You may want to use this in queries to specify fetch conditions, for example:
    ///
    ///     box.query { ImageEmbedding.createdAt > 1234 }
    internal static var createdAt: Property<ImageEmbedding, Date, Void> { return Property<ImageEmbedding, Date, Void>(propertyId: 8, isPrimaryKey: false) }

    fileprivate func __setId(identifier: ObjectBox.Id) {
        self.id = Id(identifier)
    }
}

extension ObjectBox.Property where E == ImageEmbedding {
    /// Generated entity property information.
    ///
    /// You may want to use this in queries to specify fetch conditions, for example:
    ///
    ///     box.query { .id == myId }

    internal static var id: Property<ImageEmbedding, Id, Id> { return Property<ImageEmbedding, Id, Id>(propertyId: 1, isPrimaryKey: true) }

    /// Generated entity property information.
    ///
    /// You may want to use this in queries to specify fetch conditions, for example:
    ///
    ///     box.query { .name.startsWith("X") }

    internal static var name: Property<ImageEmbedding, String, Void> { return Property<ImageEmbedding, String, Void>(propertyId: 2, isPrimaryKey: false) }

    /// Generated entity property information.
    ///
    /// You may want to use this in queries to specify fetch conditions, for example:
    ///
    ///     box.query { .galleryFacePath.startsWith("X") }

    internal static var galleryFacePath: Property<ImageEmbedding, String, Void> { return Property<ImageEmbedding, String, Void>(propertyId: 3, isPrimaryKey: false) }

    /// Generated entity property information.
    ///
    /// You may want to use this in queries to specify fetch conditions, for example:
    ///
    ///     box.query { .galleryImagePath.startsWith("X") }

    internal static var galleryImagePath: Property<ImageEmbedding, String, Void> { return Property<ImageEmbedding, String, Void>(propertyId: 4, isPrimaryKey: false) }

    /// Generated entity property information.
    ///
    /// You may want to use this in queries to specify fetch conditions, for example:
    ///
    ///     box.query { .providedImagePath.startsWith("X") }

    internal static var providedImagePath: Property<ImageEmbedding, String, Void> { return Property<ImageEmbedding, String, Void>(propertyId: 5, isPrimaryKey: false) }

    /// Generated entity property information.
    ///
    /// You may want to use this in queries to specify fetch conditions, for example:
    ///
    ///     box.query { .providedFacePath.startsWith("X") }

    internal static var providedFacePath: Property<ImageEmbedding, String, Void> { return Property<ImageEmbedding, String, Void>(propertyId: 6, isPrimaryKey: false) }

    /// Generated entity property information.
    ///
    /// You may want to use this in queries to specify fetch conditions, for example:
    ///
    ///     box.query { .embeddings.isNotNil() }

    internal static var embeddings: Property<ImageEmbedding, HnswIndexPropertyType, Void> { return Property<ImageEmbedding, HnswIndexPropertyType, Void>(propertyId: 7, isPrimaryKey: false) }

    /// Generated entity property information.
    ///
    /// You may want to use this in queries to specify fetch conditions, for example:
    ///
    ///     box.query { .createdAt > 1234 }

    internal static var createdAt: Property<ImageEmbedding, Date, Void> { return Property<ImageEmbedding, Date, Void>(propertyId: 8, isPrimaryKey: false) }

}


/// Generated service type to handle persisting and reading entity data. Exposed through `ImageEmbedding.EntityBindingType`.
internal final class ImageEmbeddingBinding: ObjectBox.EntityBinding, Sendable {
    internal typealias EntityType = ImageEmbedding
    internal typealias IdType = Id

    internal required init() {}

    internal func generatorBindingVersion() -> Int { 1 }

    internal func setEntityIdUnlessStruct(of entity: EntityType, to entityId: ObjectBox.Id) {
        entity.__setId(identifier: entityId)
    }

    internal func entityId(of entity: EntityType) -> ObjectBox.Id {
        return entity.id.value
    }

    internal func collect(fromEntity entity: EntityType, id: ObjectBox.Id,
                                  propertyCollector: ObjectBox.FlatBufferBuilder, store: ObjectBox.Store) throws {
        let propertyOffset_name = propertyCollector.prepare(string: entity.name)
        let propertyOffset_galleryFacePath = propertyCollector.prepare(string: entity.galleryFacePath)
        let propertyOffset_galleryImagePath = propertyCollector.prepare(string: entity.galleryImagePath)
        let propertyOffset_providedImagePath = propertyCollector.prepare(string: entity.providedImagePath)
        let propertyOffset_providedFacePath = propertyCollector.prepare(string: entity.providedFacePath)
        let propertyOffset_embeddings = propertyCollector.prepare(values: entity.embeddings)

        propertyCollector.collect(id, at: 2 + 2 * 1)
        propertyCollector.collect(entity.createdAt, at: 2 + 2 * 8)
        propertyCollector.collect(dataOffset: propertyOffset_name, at: 2 + 2 * 2)
        propertyCollector.collect(dataOffset: propertyOffset_galleryFacePath, at: 2 + 2 * 3)
        propertyCollector.collect(dataOffset: propertyOffset_galleryImagePath, at: 2 + 2 * 4)
        propertyCollector.collect(dataOffset: propertyOffset_providedImagePath, at: 2 + 2 * 5)
        propertyCollector.collect(dataOffset: propertyOffset_providedFacePath, at: 2 + 2 * 6)
        propertyCollector.collect(dataOffset: propertyOffset_embeddings, at: 2 + 2 * 7)
    }

    internal func createEntity(entityReader: ObjectBox.FlatBufferReader, store: ObjectBox.Store) -> EntityType {
        let entity = ImageEmbedding()

        entity.id = entityReader.read(at: 2 + 2 * 1)
        entity.name = entityReader.read(at: 2 + 2 * 2)
        entity.galleryFacePath = entityReader.read(at: 2 + 2 * 3)
        entity.galleryImagePath = entityReader.read(at: 2 + 2 * 4)
        entity.providedImagePath = entityReader.read(at: 2 + 2 * 5)
        entity.providedFacePath = entityReader.read(at: 2 + 2 * 6)
        entity.embeddings = entityReader.read(at: 2 + 2 * 7)
        entity.createdAt = entityReader.read(at: 2 + 2 * 8)

        return entity
    }
}


/// Helper function that allows calling Enum(rawValue: value) with a nil value, which will return nil.
fileprivate func optConstruct<T: RawRepresentable>(_ type: T.Type, rawValue: T.RawValue?) -> T? {
    guard let rawValue = rawValue else { return nil }
    return T(rawValue: rawValue)
}

// MARK: - Store setup

fileprivate func cModel() throws -> OpaquePointer {
    let modelBuilder = try ObjectBox.ModelBuilder()
    try ImageEmbedding.buildEntity(modelBuilder: modelBuilder)
    modelBuilder.lastEntity(id: 1, uid: 6104801715135556352)
    modelBuilder.lastIndex(id: 1, uid: 2239386923453451264)
    return modelBuilder.finish()
}

extension ObjectBox.Store {
    /// A store with a fully configured model. Created by the code generator with your model's metadata in place.
    ///
    /// # In-memory database
    /// To use a file-less in-memory database, instead of a directory path pass `memory:` 
    /// together with an identifier string:
    /// ```swift
    /// let inMemoryStore = try Store(directoryPath: "memory:test-db")
    /// ```
    ///
    /// - Parameters:
    ///   - directoryPath: The directory path in which ObjectBox places its database files for this store,
    ///     or to use an in-memory database `memory:<identifier>`.
    ///   - maxDbSizeInKByte: Limit of on-disk space for the database files. Default is `1024 * 1024` (1 GiB).
    ///   - fileMode: UNIX-style bit mask used for the database files; default is `0o644`.
    ///     Note: directories become searchable if the "read" or "write" permission is set (e.g. 0640 becomes 0750).
    ///   - maxReaders: The maximum number of readers.
    ///     "Readers" are a finite resource for which we need to define a maximum number upfront.
    ///     The default value is enough for most apps and usually you can ignore it completely.
    ///     However, if you get the maxReadersExceeded error, you should verify your
    ///     threading. For each thread, ObjectBox uses multiple readers. Their number (per thread) depends
    ///     on number of types, relations, and usage patterns. Thus, if you are working with many threads
    ///     (e.g. in a server-like scenario), it can make sense to increase the maximum number of readers.
    ///     Note: The internal default is currently around 120. So when hitting this limit, try values around 200-500.
    ///   - readOnly: Opens the database in read-only mode, i.e. not allowing write transactions.
    ///
    /// - important: This initializer is created by the code generator. If you only see the internal `init(model:...)`
    ///              initializer, trigger code generation by building your project.
    internal convenience init(directoryPath: String, maxDbSizeInKByte: UInt64 = 1024 * 1024,
                            fileMode: UInt32 = 0o644, maxReaders: UInt32 = 0, readOnly: Bool = false) throws {
        try self.init(
            model: try cModel(),
            directory: directoryPath,
            maxDbSizeInKByte: maxDbSizeInKByte,
            fileMode: fileMode,
            maxReaders: maxReaders,
            readOnly: readOnly)
    }
}

// swiftlint:enable all
