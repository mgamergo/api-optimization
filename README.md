# 🚀 PostgreSQL Indexing & API Performance Benchmark

A practical backend performance study evaluating:

* PostgreSQL single-column and composite indexes
* Pagination behavior
* High-selectivity filtering
* Payload size impact
* System saturation under load
* Real-world VPS throughput limits

---

## 🏗️ Tech Stack

* **Node.js**
* **Prisma ORM**
* **PostgreSQL**
* **Autocannon** (load testing)
* VPS: **1 vCPU** and **1 GB RAM**

---

# 🎯 Objective

To measure and validate:

* How indexes impact query performance
* When composite indexes are beneficial
* How payload size affects latency
* How throughput scales with concurrency
* Where system saturation occurs

All findings are backed by real benchmarks and stress testing.

---

# 📊 Schema Used

```prisma
model Record {
  id               String   @id @default(uuid())
  title            String   @db.VarChar(150)
  description      String?
  category         String?  @db.VarChar(50)
  status           String?  @db.VarChar(20)
  score            Int
  score_un_indexed Int
  price            Float
  isActive         Boolean  @default(true)
  createdAt        DateTime @default(now())
  updatedAt        DateTime @updatedAt

  @@index([category])
  @@index([status])
  @@index([createdAt])
  @@index([score])
}

model Test_indexed {
  id        String   @id @default(uuid())
  name      String
  value     Int
  isActive  Boolean  @default(true)

  @@index([value])
  @@index([value, isActive])
}

model Test_unindexed {
  id        String   @id @default(uuid())
  name      String
  value     Int
  isActive  Boolean  @default(true)
}
```

> **Record** table is a row with high data volume 
> used to test raw perofrmance and pagination

> The two **Test_X** tables are primarily used to test the impact of indexes 
> and each contain about 10k rows

---

# 🔍 Key Experiments & Findings

---

## 1️⃣ Baseline – Fetch All Records (500,000 rows)

| Metric  | Value  |
| ------- | ------ |
| DB Time | ~14.5s |
| Network | ~14.5s |

### Insight

Fetching the entire dataset is not scalable.
Payload size dominates performance.

---

## 2️⃣ Offset Pagination (1000 rows per page)

| Page | DB Time |
| ---- | ------- |
| 1    | ~302ms  |
| 5    | ~299ms  |
| 10   | ~330ms  |

### Insight

Pagination drastically improves performance.
Offset cost increases slightly for deeper pages.

---

## 3️⃣ High-Selectivity Index Test (score > 950)

| Type        | DB Time |
| ----------- | ------- |
| Non-Indexed | ~1366ms |
| Indexed     | ~840ms  |

### Result

~38% faster with index.

---

## 4️⃣ Single-Column Index (value ≥ 40)

| Type        | DB Time |
| ----------- | ------- |
| Indexed     | ~320ms  |
| Non-Indexed | ~560ms  |

### Result

~43% improvement with B-tree index.

---

## 5️⃣ Composite Index (value ≥ 40 AND isActive = true)

| Type        | DB Time |
| ----------- | ------- |
| Indexed     | ~54ms   |
| Non-Indexed | ~81ms   |

### Result

~32% improvement using composite index.

Composite index order proved critical.

---

# 📦 Payload Optimization Impact

Original (no limit, full row selection):

* ~17 req/sec
* ~1150ms latency
* 217 MB transferred in 20s

After:

```ts
take: 50
select: { id: true, value: true }
```

Performance improved to:

* ~133 req/sec
* ~150ms latency
* 768 KB transferred

### Key Learning

Payload size can be a bigger bottleneck than indexing.

---

# ⚡ Load Testing (Autocannon)

### 20 Connections

* ~133 req/sec
* ~150ms latency

### 50 Connections

* ~136 req/sec
* ~363ms latency

### 100 Connections

* ~135 req/sec
* ~728ms latency

---

# 📈 Throughput Saturation

System plateaued at:

> ~130–140 requests/sec

Increasing concurrency:

* Did NOT increase throughput
* Increased latency linearly

Validated using queueing theory:

```
L = λW
```

Where:

* L = concurrency
* λ = throughput
* W = latency

Measured values matched theoretical expectations.

---

# 🖥️ VPS Capacity Result

On a **1 vCPU VPS**:

* Sustainable throughput ≈ **135 RPS**
* CPU-bound saturation
* Stable at 100 concurrent connections
* No crashes or instability

System behavior was predictable and mathematically consistent.

---

# 🧠 Engineering Lessons

* Indexes improve performance only with proper selectivity.
* Composite index order matters.
* Pagination is mandatory for scalability.
* Payload size heavily impacts latency.
* Throughput plateaus at CPU capacity.
* Concurrency increases latency after saturation.
* Performance must be measured under multiple concurrency levels.

---

# ✅ Conclusion

This project demonstrates:

* Practical index design
* Measurable performance optimization
* Real-world load testing
* Bottleneck identification
* Throughput saturation analysis
* Mathematical validation of backend behavior

The system is:

* Stable
* Measured
* Predictable
* Production-aware within defined scope

---

# 📌 Status

**Phase 1 Complete**

Future extensions could include:

* Postgres configuration tuning
* Connection pool analysis
* Caching layer (Redis)
* Horizontal scaling experiments
* Read replica benchmarking

---