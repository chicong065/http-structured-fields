# Benchmark Results

Run via `pnpm bench`. Numbers vary by hardware; ratios across releases are what matter.

## v1.0.0

Measured on Apple Silicon (arm64), Node.js v22. All figures are operations per second (hz).

### Parse benchmarks

| Benchmark                      | ops/sec   | mean (µs) |
| ------------------------------ | --------- | --------- |
| parseDictionary cache-control  | 375,211   | 0.0027    |
| parseList accept-ch            | 450,918   | 0.0022    |
| parseDictionary priority       | 2,075,408 | 0.0005    |
| parseItem token with parameter | 934,510   | 0.0011    |

### Serialize benchmarks

| Benchmark                         | ops/sec   | mean (µs) |
| --------------------------------- | --------- | --------- |
| serializeDictionary cache-control | 1,438,941 | 0.0007    |
| serializeList accept-ch           | 1,526,186 | 0.0007    |

## Bundle Size

Measured on Apple Silicon (arm64), Node.js v22, tsdown v0.21.10.

| Bundle                               | Size         | Gzipped     |
| ------------------------------------ | ------------ | ----------- |
| Full ESM (`dist/index.js`)           | 35,627 bytes | 8,654 bytes |
| `parseDictionary` only (tree-shaken) | 17,387 bytes | 4,450 bytes |

Tree-shaking drops the serializer, construct helpers, and schema layer entirely.
Run `pnpm size` to reproduce.
