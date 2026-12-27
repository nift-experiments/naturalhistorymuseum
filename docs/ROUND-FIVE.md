# Round-five Nift v4.23.0 engineering campaign — faithful migration

Date: 27–28 December 2026 UTC. Official published Nift v4.23.0 binary; paired v4.22/v4.23 50k comparison; Nift core unchanged.

## Provenance and environment

- Official GitHub release: <https://github.com/nift-dev/nift/releases/tag/v4.23.0> (published 2026-12-27T17:55:51Z).
- Official Linux archive `nift-4.23.0-linux-x86_64.tar.gz` SHA-256 `48bc477cf44857c3d6e801afb22d3f0665c19896a8bedc892df5c52f41b205c2`; extracted executable SHA-256 `0cc22a835dc22474f8b38bbfccf24e72a770856741715495fc9756d45088d2a9`; reports `Nift v4.23.0` (release commit `5f36485`). v4.22 paired binary SHA-256 `3e890ff1…`; v4.21 baseline `38185e85…`.
- Raw snapshot archive SHA-256 `d48dee823f2a58874751fe8c3e4a29f18207ff6544b9419479df384ef86e40db`; manifest SHA-256 `287f36aa27bc9f8ce52e78cec9975105ecd44bb7fe3ccd4cbe24579c8b2fbcf8`; 7,204,791 records / 7,204,807 tracked pages. Raw snapshot reused; not reacquired.
- Hosts: fresh Sydney Linode `g6-standard-6` (6 vCPU / 16 GiB / 315 GiB, AMD EPYC 7713 under KVM 2.0 GHz base, Ubuntu 24.04.5, Python 3.12.3, SQLite 3.45.1); project `build-threads: 4` for controlled baseline, Go prepare `--workers 6`, project-level `template-engine: "vm-strict"` for VM measurements; legacy full builds used explicit `NIFT_VM_TEMPLATES=0`; incremental-mode `modified` unless noted.
- Infrastructure boundary: API attempts to add larger shared, dedicated 4/8/16/32-vCPU and g7/g8 high-performance instances returned the account active-service limit (captured probes and create-watch logs; see `hardware_probe.json` in campaign evidence); only g6-standard-4/6 were provisioned. This is an account boundary at campaign time, not evidence of plan-wide unavailability; 8/16/dedicated/faster-generation hardware remains unmeasured. Cross-instance same-plan measurements carry host shared-CPU variance; paired ABBA 50k v4.22/v4.23 measurements isolate software deltas.

## Controlled full-corpus results

| Operation | v4.22 (historical same-plan) | v4.23 (measured) |
|---|---:|---:|
| Data preparation (Go prepare, 6 workers) | 8.87 min | 7.91 min |
| Full Nift build — legacy (4 threads) | 41.30 min | 46.82 min |
| Full Nift build — VM (vm-strict, 4 threads) | 27.69 min | 29.04 min |
| Complete publication pipeline (prepare + search + sitemap + VM full) | 43.65 min | 43.35 min |
| Global settled no-op | 60.6 s | 6.31 s |
| Global status | 54.1 s | 6.17 s |
| Global 1 dirty page | 77.2 s | 46.3 s |
| Global 10 dirty pages | 78.8 s | 41.2 s |
| Clean targeted specimen command | 6.3 ms | 2474.4 ms |
| Complete single-record edit | 0.085 s | 2.62 s |
| Complete 1,000 contiguous edits | — | 3.56 s |
| Complete 1,000 random edits | — | 3.97 s |
| Complete add 1 / 1,000 | 0.227 s / 2.69 s | 3.12 s / 10.5 s |
| Complete delete 1 / 1,000 | 9.94 s / 10.7 s | 3.04 s / 3.70 s |
| Full-build peak process RSS (VM) | 7.93 GiB | 8.54 GiB |
| Tracked registry baseline size | 1.13 GB | 1.14 GB |

Full publication phases on v4.23: prepare 7.91 min at 1.05 GiB process RSS; search SQLite/FTS 5.76 min; sitemaps 38.3 s; VM full build 29.04 min at 8.54 GiB peak RSS / cgroup anon peak 8.52 GiB; legacy full build 46.82 min at 8.50 GiB. Full-corpus verification passed; full page-manifest byte comparison is qualified by host/source timing (agent legacy/VM counts both 7,204,809 and sampled specimen bytes identical, but full hashes differ on non-record pages because the legacy host used an earlier prepare revision; faithful legacy manifest was overwritten by the VM6 build after a race) and is retained as counts/hashes/sample in evidence.

## Global incremental operations

Settled no-op repetitions (v4.23): 6.27 s, 6.31 s, 6.31 s. First/second incremental 81.6 s / 16.3 s; status 6.17 s; status after 11.2 s. Dirty workloads: 1 page 46.3 s, 10 41.2 s, 100 45.8 s, 1,000 41.4 s; limited shared template 37.3 s. Peak process RSS during global validation is retained per observation in summary JSON. The v4.23 fast path is host/project-dependent: faithful improved sharply (settled no-op 6.31 s vs historical 60.6 s; status 6.17 s vs 54.1 s), while the agent project on the measured host regressed (settled no-op 67.5 s vs 11.7 s historical; status 40.6 s vs 11.3 s); per-page absence/dependency checks remain visible in this optional-content project. Post-churn/post-cycle global runs also slowed; no universal speedup claim is made.

## Targeted and complete publication

Clean targeted medians: specimen 2474.4 ms, index-lot 2469.3 ms, artefact 2473.5 ms, complex 2493.1 ms, index 2487.0 ms. `/` is not tracked (root page name is `index`). These are a material regression from v4.22 millisecond targeted commands: modified-mode targets now load the full authoritative page-cache into memory (process RSS 1.93 GiB). On 50k, hybrid targeted RSS was ~11 MB vs ~25 MB modified; the full 7.2M project was not rebuilt in hybrid.

| Complete publication workload | Median wall | Peak process RSS |
|---|---:|---:|
| Single edit | 2.62 s | 1.93 GiB |
| 10 edits | 2.59 s | 1.93 GiB |
| 100 edits | 2.70 s | 1.93 GiB |
| 1,000 contiguous edits | 3.56 s | 1.93 GiB |
| 1,000 random edits | 3.97 s | 1.94 GiB |
| Search-affecting edit | 2.58 s | 1.93 GiB |
| Single revert | 2.56 s | 1.93 GiB |
| 100 batch revert | 2.65 s | 1.93 GiB |

## Batch additions and removals (complete pipeline)

Complete single-record edit here is 2.62 s with 1.93 GiB peak RSS; the Nift targeted-build load dominates the migration stages. Historic v4.22 single-edit values were 0.074 s agent / 0.085 s faithful.

| Operation | Complete wall | Prepare | Nift build | Search update | Sitemap update |
|---|---:|---:|---:|---:|---:|
| Add 1 | 3.12 s | 0.007 s | 2.75 s | 0.007 s | 0.252 s |
| Delete 1 | 3.04 s | 0.006 s | 2.68 s | 0.006 s | 0.245 s |
| Add 10 | 3.21 s | 0.011 s | 2.86 s | 0.007 s | 0.251 s |
| Delete 10 | 3.14 s | 0.009 s | 2.74 s | 0.006 s | 0.269 s |
| Add 100 | 3.65 s | 0.252 s | 2.96 s | 0.021 s | 0.280 s |
| Delete 100 | 3.52 s | 0.031 s | 3.04 s | 0.012 s | 0.300 s |
| Add 1000 | 10.5 s | 3.92 s | 5.08 s | 0.078 s | 0.361 s |
| Delete 1000 | 3.70 s | 0.180 s | 2.65 s | 0.055 s | 0.513 s |
| Add 10000 | 28.4 s | 6.52 s | 9.24 s | 0.550 s | 6.88 s |
| Delete 10000 | 15.7 s | 1.73 s | 2.70 s | 0.445 s | 8.70 s |

### Overlay growth and compaction

Baseline tracked.json 1.14 GB; overlay 0.1 KB; page-cache 2.17 GB; routes.jsonl 1.77 GB. After 5 add/remove cycles of 100 records plus cumulative net additions, cycle wall/stage and size observations are retained in `round-five.json`. Global no-op before/after cycles: 48.9 s → 122.1 s; targeted base before/after: 2.72 s → 9.35 s. Explicit compaction (`NIFT_TRACKING_OVERLAY_MAX_OPS=8` on a 10-entry batch): 10.19 min at 6.88 GiB peak RSS; canonical JSON valid=True, entries=7204817.

Compaction policy: leave the default net-delta overlay in place during ordinary edits; schedule explicit compaction deliberately (after large imports/churn or when canonical/overlay churn exceeds operational budget). Environment thresholds below 8 ops or 4 KiB fall back to built-in defaults. At 7.2M entries explicit compaction is heavy: faithful took 611 s / 6.88 GiB RSS and the agent attempt was OOM-killed after 407 s at 3.89 GiB RSS; budget maintenance windows and memory headroom.

## Incremental modes and template renderer

| Renderer + mode (50k genuine subset) | Full | Settled no-op | Status | Targeted median | Dirty 1 | Output digest |
|---|---:|---:|---:|---:|---:|---:|
| legacy_modified | 16.2 s | 0.094 s | 0.086 s | 31.4 ms | 0.304 s | PASS |
| legacy_hash | 22.6 s | 3.13 s | 2.86 s | 15.8 ms | 3.01 s | PASS |
| legacy_hybrid | 26.3 s | 0.956 s | 1.00 s | 17.2 ms | 1.11 s | PASS |
| vm_modified | 7.77 s | 0.091 s | 0.073 s | 32.9 ms | 0.254 s | PASS |
| vm_hash | 15.7 s | 2.57 s | 2.52 s | 12.7 ms | 2.58 s | PASS |
| vm_hybrid | 16.6 s | 1.06 s | 0.899 s | 37.9 ms | 1.19 s | PASS |

Recommendations: keep `modified` for trusted persistent local checkouts only after accounting for the v4.23 targeted-build page-cache regression; use `hash` where unconditional content hashing is required; trial `hybrid` (mature standard in v4.23; `hybrid-exp` alias) with a full rebuild for cross-machine/agent/CI caches because it reconciles timestamp-only changes without output rebuilds while detecting timestamp-preserving content edits (full 7.2M hybrid unmeasured). VM is project-configured `vm-strict` here; legacy remains a supported fallback for strict compatibility.

## Paired v4.22/v4.23 and hardware scaling

- Paired 50,016-record ABBA VM full builds (same host): v4.22 10.7 s, 7.27 s; v4.23 8.92 s, 7.74 s. Settled no-op medians: v4.22 0.150 s vs v4.23 0.071 s.
- Native tracking batch 100: v4.22 add/remove 0.038 s / 0.026 s; v4.23 0.038 s / 0.022 s.

### Thread scaling — vm (50,016 genuine records, one 6-vCPU host)

| Threads | Full | Settled no-op | Single edit | Shared template | Batch add | Batch remove | Peak RSS | CPU util |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 30.3 s | 0.222 s | 0.448 s | 26.0 s | 0.477 s | 0.361 s | 98.8 MiB | 100% |
| 2 | 13.6 s | 0.160 s | 0.351 s | 15.1 s | 0.423 s | 0.335 s | 79.6 MiB | 190% |
| 4 | 9.96 s | 0.121 s | 0.261 s | 7.67 s | 0.454 s | 0.357 s | 77.2 MiB | 353% |
| 6 | 5.79 s | 0.079 s | 0.224 s | 5.63 s | 0.406 s | 0.294 s | 72.3 MiB | 480% |
| 8* | 5.85 s | 0.070 s | 0.185 s | 5.43 s | 0.374 s | 0.263 s | 78.2 MiB | 490% |
| 16* | 6.31 s | 0.092 s | 0.308 s | 7.48 s | 0.500 s | 0.370 s | 74.5 MiB | 486% |

`*` = oversubscribed beyond the six available vCPUs. Dedicated 8/16/32-vCPU and newer-generation CPU plans were not measured because the account active-service limit blocked additional instances (see hardware probe evidence); this is not evidence of general plan unavailability.


### Thread scaling — legacy (50,016 genuine records, one 6-vCPU host)

| Threads | Full | Settled no-op | Single edit | Shared template | Batch add | Batch remove | Peak RSS | CPU util |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 55.5 s | 0.225 s | 0.387 s | 57.3 s | 0.682 s | 0.339 s | 97.1 MiB | 100% |
| 2 | 29.8 s | 0.160 s | 0.341 s | 27.5 s | 0.531 s | 0.293 s | 82.8 MiB | 194% |
| 4 | 14.4 s | 0.095 s | 0.270 s | 14.0 s | 0.463 s | 0.315 s | 75.1 MiB | 369% |
| 6 | 10.0 s | 0.103 s | 0.276 s | 10.3 s | 0.468 s | 0.311 s | 73.1 MiB | 529% |
| 8* | 12.3 s | 0.082 s | 0.230 s | 11.1 s | 0.437 s | 0.311 s | 72.1 MiB | 529% |
| 16* | 12.2 s | 0.083 s | 0.228 s | 10.4 s | 0.447 s | 0.302 s | 74.1 MiB | 517% |

`*` = oversubscribed beyond the six available vCPUs. Dedicated 8/16/32-vCPU and newer-generation CPU plans were not measured because the account active-service limit blocked additional instances (see hardware probe evidence); this is not evidence of general plan unavailability.


## Infrastructure and cost receipt

Four on-demand g6-standard-6 instances (6 vCPU / 16 GiB) ran for 14.3215 instance-hours at $0.144/h = **$2.0623** of campaign instance compute (per-instance: host 3.9598 h / $0.5702, host2 3.9595 h / $0.5702, host3 3.2981 h / $0.4749, host4 3.1041 h / $0.447). Cost is computed from Linode create/delete timestamps at the plan on-demand rate; it excludes shared-account instances owned by other work, tax, storage/transfer overage and support. All four instances were deleted and GET /linode/instances/{id} returned HTTP 404 for each; receipt: `nhm-v423-campaign/out/evidence/cost_receipt.json` and `investigation/evidence/round-five.json`.


## Correctness and verification

| Full-corpus verification suite | Result |
|---|---:|
| incremental | True |
| fast | True |
| parity | True |
| streaming | True |

Fixtures and feature tests: `round5_feature_tests.py`, `round3_fixture_tests.py`, `v422_feature_tests.py` and 50k six-configuration matrix passed; tracking interruption test passed rollback/recovery; route-inventory overlay/sitemap targeted updates and compaction were verified on synthetic and genuine record deletions/re-adds. Raw evidence is retained in `nhm-v423-campaign/evidence/` and `investigation/evidence/round-five.json`.
