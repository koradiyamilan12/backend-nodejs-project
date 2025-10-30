Index Type | Use Case

B-tree : Default, equality + range queries

Hash : Equality queries
=> Sirf equality queries ke liye best hai (= ya IN).

GiST : Complex data, geometric data, full-text search

SP-GiST : Space-partitioned data, time series, multi-dimensional

BRIN : Large, sorted tables, sequential scans

B-Tree: Default, equality + range queries ke liye.
Hash: Fast equality lookups.
GiST/SP-GiST: Complex/spatial data aur text search.
BRIN: Large, sorted tables ke liye, small size.

Summary of indexing types:

BTREE → Default, great for equality & range queries.

HASH → Very fast for equality queries only.

GIST → Supports geometric data, full-text search, and complex queries.

GIN → Optimized for full-text search and array operations.

BRIN → Space-efficient, best for large, sequentially ordered data.

B-Tree Index (default) – Great for equality and range queries.

Hash Index – Optimized for equality checks.

GIN (Generalized Inverted Index) – Used for array, JSONB, and full-text search.

GiST (Generalized Search Tree) – Good for geometric data.

BRIN (Block Range Index) – Efficient for large, sequential data.

Unique Index – Ensures values are unique.

Composite Index – Index on multiple columns.

Index Type Best Use Case Sequelize Support
B-Tree Equality & Range ✅
Hash Equality only ❌ (raw query only)
GIN Array / JSONB / Full-text ❌ (raw query)
GiST Geometric / Full-text ❌ (raw query)
BRIN Large sequential data ❌ (raw query)
Unique Enforce uniqueness ✅
Composite Multiple columns ✅

Types of Locks:

UPDATE Lock → Row ko update/delete ke liye block karo. (Dusra sirf read kar sakta hai)

SHARE Lock → Sirf read karna hai, koi update nahi hoga. Multiple readers allowed.

KEY SHARE Lock → Keys (primary/unique) safe rakho, non-key update allowed.

NO KEY UPDATE Lock → Non-key columns update karo, keys change mat karo.

1. DRY (Don’t Repeat Yourself)
   => Same code baar-baar likhne ki jagah reusable banao.

2. KISS (Keep It Simple, Stupid)
   => Code unnecessarily complex mat banao. Simple aur clear likho.

3. YAGNI (You Aren’t Gonna Need It)
   => Future ke liye features mat banao jo abhi kaam me nahi aa rahe. Sirf wahi banao jo requirement hai.

Summary

DRY → Duplicate code avoid karo, reuse karo.

KISS → Simple rakho, over-complicate mat karo.

YAGNI → Jo abhi chahiye wahi banao, unnecessary future code mat likho.


