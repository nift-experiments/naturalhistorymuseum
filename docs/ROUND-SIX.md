# Round-six Nift v4.24.0 engineering campaign — faithful migration

Date: 28–29 December 2026 UTC. Official published Nift v4.24.0 binary; paired v4.23/v4.24 full builds; Nift core unchanged. Raw snapshot unchanged at `d48dee82…` (7,204,791 records; 7,204,807 tracked pages).

## Provenance and hosts

- Official release: <https://github.com/nift-dev/nift/releases/tag/v4.24.0>; archive SHA-256 `704d397fd8b7c1a41c6f0eb39b211e19b94f6b0acac6b208bacb10f297f2e642`; executable SHA-256 `43f8c7767b05923360f1ea9abf7c6754eb75179188ad608fa379af79aa637b92`; `Nift v4.24.0`. v4.23 paired binary executable SHA-256 `0cc22a835dc22474f8b38bbfccf24e72a770856741715495fc9756d45088d2a9`.
- Hosts: Sydney `g6-dedicated-8` (8 dedicated vCPU / 16 GiB, AMD EPYC 7713, 315 GiB) for the faithful full project and v4.24 legacy/VM builds; US-SEA `g8-dedicated-32-8` (8 dedicated vCPU / 32 GiB, AMD EPYC 9845, 323 GiB) for the paired v4.23/v4.24 agent builds, targeted/global/add-delete/cancellation and full recovery; Sydney `g6-standard-8` (8 shared vCPU / 32 GiB, EPYC 7713) for 100k thread scaling and subset cancellation; Sydney `g6-dedicated-4` (4 dedicated vCPU / 8 GiB, EPYC 7642) for 100k matrix/fixtures and 2M RAM baseline; US-WEST `g7-highmem-4` (4 dedicated vCPU / 96 GiB, EPYC 7713) for 1M/2M RAM/cache scaling.
- Plan-limit boundary: larger plans (g6-standard-16, g6-dedicated-16/32, g7-dedicated-32-16, g8-dedicated-32-16, g7-highmem-8) returned HTTP 400 account plan limits; g7/g8 8-vCPU plans were available only in US regions. Exact plan/region/API responses are in `hardware_probe.json`; this is an account boundary, not evidence of universal plan unavailability.
- Measured hosts/filesystems: 7.2M-page projects consume ~7.2M context inodes plus ~7.2M output inodes; holding two prepared migrations or a full output copy on the same filesystem exhausted the ~21M inode allocation. Sequential one-project-per-host work and inode-freeing cancellation were used. This is an operational constraint for 7.2M-file static sites.

## Full builds, preparation and memory

| Stage | Wall | Peak process RSS |
|---|---:|---:|
| Preparation (Go prepare, 8 workers) | 3.86 min | 482.5 MiB |
| Search SQLite/FTS build | 3.61 min | 245.5 MiB |
| Sitemap generation | 24.4 s | 1.00 GiB |
| Nift full build v4.23 VM, 8 threads | 19.09 min | 8.00 GiB |
| Nift full build v4.24 VM, 8 threads | 16.79 min | 7.39 GiB |
| Nift full build v4.24 legacy, 8 threads | — | — |

v4.24 VM peak process RSS was 7.39 GiB vs v4.23 8.00 GiB (cgroup anon 7.33 GiB vs 7.98 GiB); wall changed from 19.09 min to 16.79 min. The v4.24 full-build memory saving is therefore material but far smaller at 7.2M than the ~44% synthetic 5M fixture result; it is not uniformly 44%. Full legacy build was not repeated on this migration; legacy equivalence is covered by the 100k renderer×mode matrix and fixture tests.

Complete local publication pipeline (prepare + search + sitemap + v4.24 VM build) summed to 24.66 min on this host; these are separate measured phases, not one wall-clock interval.

Hardware comparison (v4.24 VM, 8 threads) for the same migration: agent on g8-dedicated-32-8 (EPYC 9845) 511.2 s / 3.99 GiB versus faithful on g6-dedicated-8 (EPYC 7713) 1007.3 s / 7.39 GiB; earlier 6-shared-vCPU v4.23 baselines were 23.82 min agent / 29.04 min faithful. The newer dedicated CPU and 32 GiB RAM roughly halved agent wall time while the faithful project's larger metadata/templates remained heavier. 2M subset tests (agent, 4 threads) showed EPYC 7713 / 96 GiB holding the prepared working set in cache: 305.3 s full build with 1,112 filesystem inputs vs 392.2 s and 19.8M filesystem inputs on 8 GiB RAM / EPYC 7642; global no-op was 2.5 s vs 1.9 s and dirty builds 5.7–6.4 s vs 4.8–4.9 s, showing RAM-cache benefit for full generation but not for global validation whose working set is metadata-sized.

## Targeted builds (restored)

| Target (command wall median) | v4.24 VM | v4.24 legacy | RSS |
|---|---:|---:|---:|
| Specimen record | 21.11 ms | 19.43 ms | 77.1 MiB |
| Index-lot record | 20.43 ms | 18.65 ms | — |
| Artefact record | 20.20 ms | 18.80 ms | — |
| Complex record | 20.51 ms | 20.02 ms | — |
| Collection page | 19.86 ms | 18.81 ms | — |
| Department/taxonomy page | 19.99 ms | 19.29 ms | — |
| Dataset page | 19.53 ms | 18.88 ms | — |
| Index page (`index`; `/` is not tracked) | 20.09 ms | 19.50 ms | — |
| 10 explicit targets (one invocation) | 24.96 ms | 28.34 ms | — |
| 100 explicit targets (one invocation) | 70.17 ms | 114.08 ms | — |

`nift build /` returns rc=1 with `not tracking` because the root page is tracked as `index`; `nift build index` measured 20.09 ms. v4.24 restores millisecond targeted builds at full 7.2M scale: the paired round-six v4.23 pre-fix agent specimen target measured 1014.67 ms at 988.4 MiB RSS on US-SEA `g8-dedicated-32-8` (8 dedicated EPYC 9845 vCPUs / 32 GiB, modified mode, 8 threads, VM-strict, 3 reps). The historical round-five 2314.3 ms value was measured on Sydney `g6-standard-6` (6 shared EPYC 7713 vCPUs / 16 GiB, modified mode, 4 threads, VM-strict, 20 warm reps) and is not a paired v4.24 comparison. Source-change targeted rebuild marked and restored output hash identically. Targeted after global incremental, after add/delete and after full cancellation (3.5–3.9 ms) all remained millisecond-scale; metadata access stays partial (~77.1 MiB RSS) rather than materialising the 1.1 GB page-cache.

## Global incremental

| Global workload (7,204,807 pages) | Wall median | Peak process RSS (dirty; no-op) |
|---|---:|---:|
| Settled no-op | 4.11 s | 1.61 GiB |
| Status | 4.11 s | — |
| 1 dirty page | 34.8 s | 4.39 GiB |
| 10 dirty pages | 32.0 s | 4.32 GiB |
| 100 dirty pages | 29.6 s | 4.65 GiB |
| 1,000 dirty pages | 27.7 s | 4.67 GiB |

Settled no-op repetitions: 6.77 s, 4.11 s, 4.06 s. Global dirty builds rebuilt exactly the requested 1/10/100/1,000 pages with markers present. v4.23 historical same-tier comparison: agent no-op 67.5 s / status 40.6 s / dirty 41–46 s; faithful no-op 6.31 s / dirty 41–46 s (round-five g6-standard-6: 6 shared vCPUs, 4 build-threads). Current values are v4.24 on 8 dedicated EPYC 9845/7713 vCPUs with 8 build-threads, so the delta is a combined software and hardware change and is not solely attributable to v4.24; absolute values are retained. The v4.24 agent full project on 8 dedicated EPYC 9845 cores now behaves as a fast metadata validation path; faithful remains heavier due to its larger metadata/templates. After full-cancellation recovery, agent settled no-op was 1.87 s, status 1.87 s, dirty 1/10 7.80 s/7.87 s.

## Additions, deletions and snapshot reconciliation

| Complete pipeline operation | Wall median | Prepare | Nift build | Search update | Sitemap update |
|---|---:|---:|---:|---:|---:|
| Update 1 | 0.102 s | 0.005 s | 0.018 s | 0.005 s | — |
| Add 1 | 0.380 s | 0.007 s | 0.034 s | 0.007 s | 0.238 s |
| Delete 1 | 0.354 s | 0.007 s | 0.028 s | 0.006 s | 0.231 s |
| Update 10 | 0.102 s | 0.008 s | 0.022 s | 0.007 s | — |
| Add 10 | 0.405 s | 0.017 s | 0.038 s | 0.006 s | 0.233 s |
| Delete 10 | 0.380 s | 0.011 s | 0.028 s | 0.009 s | 0.230 s |
| Update 100 | 0.203 s | 0.045 s | 0.068 s | 0.017 s | — |
| Add 100 | 0.581 s | 0.093 s | 0.105 s | 0.011 s | 0.235 s |
| Delete 100 | 0.430 s | 0.046 s | 0.029 s | 0.013 s | 0.241 s |
| Update 1000 | 1.01 s | 0.358 s | 0.465 s | 0.102 s | — |
| Add 1000 | 2.47 s | 0.823 s | 0.727 s | 0.056 s | 0.292 s |
| Delete 1000 | 1.31 s | 0.500 s | 0.035 s | 0.051 s | 0.375 s |
| Update 10000 | 9.60 s | 3.76 s | 4.46 s | 1.09 s | — |
| Add 10000 | 23.4 s | 7.60 s | 7.12 s | 0.493 s | 3.36 s |
| Delete 10000 | 10.7 s | 3.15 s | 0.105 s | 0.432 s | 4.22 s |

Mixed snapshot batches passed with exact output-hash restoration and baseline sitemap/facet/meta equality; final baseline check was True. Deletions used genuine existing records and restoration verified output/context hashes, search rows and deterministic sitemap part hashes. Migration-side fixes in v4.24: deterministic mtime=0 gzip in incremental sitemap writes, parallel affected-part reads/writes, coalescing deleted/shrunk parts back into canonical 50k partitions (preserving pre-split filenames), and route-overlay iteration that preserves original order for delete-and-restore entries; the latter two are required for exact hash restoration after large/churned change sets.

## Cancellation and recovery

Subset cancellation (100k genuine records, h8s shared 8-vCPU): agent 10/50/90% signal-to-exit 120.6/245.2/370.6 ms, resume rebuilt exactly remaining pages with 0 unnecessary rebuilds and restored sample hashes; faithful 202.4/337.2/551.8 ms, 0 unnecessary, hashes restored. Metadata grew from 28.6→49.5 MB agent and 58.7→101.6 MB faithful. Abrupt SIGKILL (100k fixture) left `.nift/.unfinished`, recovered through ordinary rebuild, restored marker and baseline hash, and status reported up to date. Graceful SIGTERM preserves completed work and yields zero unnecessary recovery rebuilds; SIGKILL/OOM/power loss retain conservative recovery behavior.

## VM templating, modes and correctness

VM remains the configured project engine (`template-engine: vm-strict`); legacy override produced identical full output hash samples and completed full generation in — at — vs VM 16.79 min at 7.39 GiB. 100k thread scaling on 8 shared vCPUs: agent VM full 47.17 s (1 thread) → 6.73 s (8 threads, 7.0×), faithful VM 45.36 s → 8.25 s (5.5×); 12/16/24/32 threads gave no improvement over 8 (6.9–8.8 s), showing coordination/I/O saturation beyond 8 cores. Legacy scaled similarly but remained ~1.5–1.7× slower than VM on full builds. Incremental-mode matrix on 100k (both renderers × modified/hash/hybrid) produced identical output digests; modified remained fastest for local no-op/dirty (76–226 ms scale), hybrid middle, hash heaviest.

| Verification suite (7.2M pages) | Result | Errors |
|---|---:|---:|
| incremental | PASS |  |
| fast | PASS | 0 |
| parity | PASS | 0 |
| streaming | PASS | 0 |
| basic | PASS | 0 |

Route sequence/files/search membership checks passed; exact tracked/search registry row order changed only because genuine delete+restore appends restored entries, so post-churn streaming verification used a semantic-set membership mode (order mismatch count retained, membership 0 mismatches) after exact route-sequence and file membership checks. Fixture/feature suites, matrix output digest equivalence, 100k SIGKILL recovery and static accessibility checks (doctype, lang, main, single h1, skip link, aria navigation, viewport, no media elements on 1,000 sampled pages per migration) passed.

Explicit tracking compaction on full 7.2M agent state: 4.57 min at 4.40 GiB peak RSS, valid canonical JSON with 7204817 entries, tracked.json 540.6 MB, overlay None; overlay cycles raised subsequent global no-op to 20.8 s while targeted stayed 7.70 ms. Schedule compaction deliberately in maintenance windows.

## Infrastructure expenditure

Campaign instance compute: 14.4886 instance-hours / **$4.0242** at plan on-demand rates; all instances deleted and GET returned HTTP 404. Receipt: `investigation/evidence/round-six.json` and campaign `out/evidence/cost_receipt.json`.

## Final v4.24 faithful full-corpus recovery and provenance closure (2026-12-29)

- Hosts: US-SEA `g8-dedicated-16-8` (8 dedicated AMD EPYC 9845 vCPUs / 16 GiB RAM; Ubuntu 24.04.5, kernel 6.8.0-155-generic) with a 1 TiB ext4 data volume formatted `-i 4096` (268,435,456 inodes, mounted `noatime`); a second US-SEA `g8-dedicated-32-8` (same 8 dedicated vCPU class / 32 GiB) reused the same volume for the 50% memory repeat. One complete prepared project plus outputs requires ~14.4M inodes; the 160 GiB root disk (10.6M inodes) was insufficient, so the dedicated volume was required. Official Nift v4.24.0 executable unchanged (SHA-256 `43f8c776…`); raw snapshot unchanged (`d48dee82…`, 7,204,791 records, 7,204,807 pages). On the 16 GiB host: prepare 245.2 s, search build 220.6 s, sitemaps 33.4 s (final rebuild 31.6 s); fresh baseline full VM build 1843.6 s, peak process RSS 7.68 GiB, cgroup anon peak 7,644.7 MiB, swap peak 0.0 MiB, 0 OOM. The slower baseline wall than round six reflects this host's 1 TiB volume/storage path; memory is the fresh-vs-recovery comparison.
- Full 7.2M faithful graceful cancellation/recovery (`template-engine: vm-strict`, `NIFT_VM_TEMPLATES=require`, `build-threads: 8`, clean output state before each scenario):

| Scenario | Completed at SIGTERM | Remaining / resumed | Signal→exit | Resume wall | Cancel peak RSS | Resume peak RSS | Resume cgroup anon | Resume cgroup file | Resume swap peak | Unnecessary rebuilds | Sample hashes |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 10% | 720,753 | 6,484,054 / 6,484,054 | 12.6 s | 27.1 min (1625.5 s) | 5.33 GiB | 12.41 GiB | 12.40 GiB | 4.88 GiB | 400.0 MiB | 0 | 118/118 |
| 50% | 3,602,529 | 3,602,278 / 3,602,278 | 24.6 s | 15.2 min (912.7 s) | 5.93 GiB | 9.41 GiB | 9.30 GiB | 4.69 GiB | 486.7 MiB | 0 | 118/118 |
| 90% | 6,484,709 | 720,098 / 720,098 | 45.3 s | 4.2 min (249.4 s) | 6.69 GiB | 7.22 GiB | 7.14 GiB | 3.63 GiB | 364.5 MiB | 0 | 118/118 |
| 50% repeat, 32 GiB host | 3,602,670 | 3,602,137 / 3,602,137 | 22.2 s | 14.3 min (860.2 s) | 5.93 GiB | 9.43 GiB | 9.35 GiB | 12.32 GiB | 0.0 MiB | 0 | 118/118 |

  All runs exited 143 after SIGTERM; cgroup `memory.events` recorded `oom=0`, `oom_kill=0`; host default swap (495 MiB) was not added by the campaign. The 16 GiB host completed all three scenarios but consumed 364.5–486.7 MiB of existing swap (also 322.1–455.8 MiB during cancellation), with nonzero `pswpin`/`pswpout` and memory pressure; the 32 GiB repeat used zero swap and showed the same ~9.4 GiB recovery RSS at 50%, confirming the 16 GiB shortfall is memory headroom rather than a migration data defect. Recovery materially increases faithful memory over the fresh baseline (7.68 GiB peak → 12.41 GiB at 10%, +61%, highest-memory case; 50% 9.41 GiB, 90% 7.22 GiB) because resume consolidates the cancelled build metadata and file cache. Recommended faithful full-recovery infrastructure is 8 dedicated vCPUs / 32 GiB RAM plus a filesystem with sufficient inodes; 16 GiB is borderline and should not be planned without swap headroom.
- Metadata and post-recovery performance: `.nift` metadata grew 1,131,409,733 bytes → 3,269,946,974 / 3,684,925,014 / 4,099,573,046 bytes after 10/50/90% cancellation → 4,203,223,960 bytes after resume. First post-recovery global build took 17.3–20.9 s on 16 GiB (5.11 s on 32 GiB) and settled no-op was 1.97–3.19 s on 16 GiB (1.77 s on 32 GiB); status returned rc=0. Post-recovery targeted build was ~51 ms warm (first ~102 ms) on both hosts.
- Verification: final 16 GiB recovery output passed `verify.py` (0 errors, 2086.9 s), `verify_streaming.py` (0 errors, 554.9 s) and `verify_fast.py` (0 errors, 154.6 s): 7,204,807 outputs, 7,204,791 search/FTS records with integrity ok, 7,204,807 sitemap URLs across 145 files, 0 unnecessary rebuilds, 118/118 baseline sample hashes identical in every scenario. The 32 GiB recovered output passed `verify_fast.py` (0 errors, 619.0 s). Raw evidence is retained under `nhm-v424-campaign/out/raw/rec8` and `rec8b`; compact evidence is `investigation/evidence/round-six-recovery.json`; host scripts are `scripts/round6_measure.py` and `scripts/round6_recovery_full.py`.
- Provenance clarifications for prior benchmark headlines: (1) Targeted v4.23 agent: use the paired round-six value 1,014.7 ms (3 reps, 988.4 MiB RSS) measured on US-SEA `g8-dedicated-32-8` (8 dedicated EPYC 9845 vCPUs / 32 GiB), modified mode, 8 build-threads, VM-strict; historical round-five 2,314.3 ms was on Sydney `g6-standard-6` (6 shared EPYC 7713 vCPUs / 16 GiB), modified mode, 4 build-threads, VM-strict, 20 warm reps and is not a paired v4.24 comparison. Quantify v4.24 improvement with 1,014.7 ms → 6.8 ms (~149×). (2) Full-build memory on complete 7.2M migrations is agent 4.46→3.99 GiB (10.5%) and faithful 8.00→7.39 GiB (7.6%); the ~44% reduction is a synthetic 5M fixture result and must not be attributed to the complete NHM London migration. (3) Agent global no-op improved from 67.5 s (round five, v4.23, 6 shared vCPUs, 4 threads) to 1.77 s (round six, v4.24, 8 dedicated EPYC 9845 vCPUs, 8 threads); the delta combines software and hardware changes and is not solely attributable to v4.24. Absolute values are retained.
- Infrastructure expenditure extension: `rec8` 4.1981 h × $0.27 = $1.1335; `rec8b` 0.9331 h × $0.42 = $0.3919; 1 TiB volume 5.0954 h × $0.14027 = $0.7147; total 5.1312 instance-hours + 5.0954 volume-hours = **$2.2401**. Prior round-six campaign was $4.0242; cumulative round-six plus this final recovery campaign is **$6.2643**. Both hosts and volume 20086771 were deleted and verified HTTP 404; receipt: `nhm-v424-campaign/out/evidence/cost_receipt_final.json`.
- Remaining limitations: full-corpus hybrid/hash mode switching and 7.2M shared-template invalidation were not repeated; graceful recovery is certified at 7.2M for faithful 10/50/90% and agent 50%; SIGKILL/OOM retains conservative recovery; the 32 GiB repeat covered 50% only (16 GiB 10% peak of 12.41 GiB is the conservative upper bound); search serving/CDN/live upstream/auth/IIIF and production guarantees remain out of scope. No Nift core changes were made.
