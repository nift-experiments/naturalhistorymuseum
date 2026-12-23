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
