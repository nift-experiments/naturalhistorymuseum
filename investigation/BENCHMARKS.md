# Benchmarks — mode `faithful`

Generated from campaign evidence ({"hostname": "localhost", "os": "Linux-6.8.0-155-generic-x86_64-with-glibc2.39", "ncpu": 6, "region": "ap-southeast", "region_label": "Sydney", "plan": "g6-standard-6", "vcpu": 6, "ram_gib": 16, "disk_gb": 320, "price_hour": 0.144}).

| Stage | Preparation s | Nift full s | Search s | Warm no-op median s | Nift peak RSS MiB |
|---|---:|---:|---:|---:|---:|
| 1000 | 1.06 | 0.45 | 0.07 | 0.01 | 10.113 |
| 10000 | 1.17 | 3.79 | 0.34 | 0.12 | 17.539 |
| 100000 | 11.79 | 42.59 | 4.19 | 0.74 | 140.941 |
| 500000 | 38.9 | 231.15 | 22.09 | 1.9 | 604.551 |
| 1000000 | 62.77 | 421.3 | 43.34 | 3.93 | 1203.02 |
| 2000000 | 126.95 | 937.28 | 89.85 | 7.62 | 2395.059 |
| 7204791 | 510.84 | 3450.33 | 338.83 | 80.9 | 8748.871 |

Raw evidence JSON is in `investigation/evidence/`. Full report: https://lab.nift.dev/sites/naturalhistorymuseum/
## Round-four v4.22.0

| Workload | Result (faithful) |
|---|---:|
| Full build v4.21 legacy | 44.01 min · 8960376 KiB peak RSS |
| Full build v4.22 legacy | 41.30 min · 8312760 KiB |
| Full build v4.22 VM require | 27.69 min · 8313732 KiB |
| Global settled no-op (v4.22 legacy) | 69.5 s |
| Global status (v4.22 legacy) | 61.6 s |
| Complete single-record edit (v4.22 legacy) | 0.085 s |
| Complete 1,000 contiguous edits (v4.22 VM) | 1.20 s |
| Complete 1,000 random edits (v4.22 VM) | 1.62 s |
| Complete add 1 record (integrated legacy) | 0.227 s |
| Complete add 1,000 records (integrated legacy) | 2.69 s |
| Complete delete 1 record (integrated legacy) | 9.94 s |
| Complete delete 1,000 records (integrated legacy) | 10.7 s |
| Clean targeted specimen command wall median | 0.006 s |

Standalone targeted command wall values are sensitive to host page-cache state; the Nift-only target stage inside complete publication is ~0.010 s legacy / 0.020 s VM. Raw bench JSON and logs are retained externally under `nhm-v422-work/evidence/`; compact raw evidence is in `investigation/evidence/round-four.json`. Known limitations and v4.23 handover: `docs/ROUND-FOUR.md`. Full report: https://lab.nift.dev/sites/naturalhistorymuseum/.

## Round-five v4.23.0

| Workload | Result (faithful) |
|---|---:|
| Full build VM v4.23 (4 threads) | 29.04 min · 8.54 GiB peak RSS |
| Full build legacy v4.23 | 46.82 min · 8.50 GiB |
| Global settled no-op | 6.31 s |
| Global status | 6.17 s |
| Complete single-record edit | 2.62 s |
| Complete 1,000 contiguous edits | 3.56 s |
| Complete 1,000 random edits | 3.97 s |
| Complete add 1 / 1,000 records | 3.12 s / 10.5 s |
| Complete delete 1 / 1,000 records | 3.04 s / 3.70 s |
| Clean targeted specimen command median | 2474.4 ms |

Raw evidence: `nhm-v423-campaign/evidence/` and `investigation/evidence/round-five.json`; full report: https://lab.nift.dev/sites/naturalhistorymuseum/.
