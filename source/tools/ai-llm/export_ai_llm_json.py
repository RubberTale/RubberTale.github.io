#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Export MySQL `ai_llm` (100.109.108.90:3306) -> data.json for rubbertale /tools/ai-llm/
"""

import datetime
import json
import os
from pathlib import Path
import pymysql

MYSQL_HOST = os.environ.get("AI_LLM_MYSQL_HOST", "100.109.108.90")
MYSQL_PORT = int(os.environ.get("AI_LLM_MYSQL_PORT", "3306"))
MYSQL_USER = os.environ.get("MYSQL_USER", "andy")
MYSQL_PWD = os.environ.get("MYSQL_PWD", "AK47@xl")
MYSQL_DB = "ai_llm"

OUT_PATH = Path(__file__).resolve().parent / "data.json"


def rnum(v, nd=2):
    if v is None:
        return None
    return round(float(v), nd)


def main():
    conn = pymysql.connect(
        host=MYSQL_HOST,
        user=MYSQL_USER,
        password=MYSQL_PWD,
        port=MYSQL_PORT,
        database=MYSQL_DB,
        charset="utf8mb4",
        cursorclass=pymysql.cursors.DictCursor,
        connect_timeout=15,
    )
    try:
        with conn.cursor() as cur:
            # 1. KPIs & counts
            cur.execute("""
                SELECT
                    COUNT(*) AS notable_total,
                    SUM(CASE WHEN is_frontier = 1 THEN 1 ELSE 0 END) AS frontier_total,
                    SUM(CASE WHEN is_open_weight = 1 THEN 1 ELSE 0 END) AS open_total,
                    SUM(CASE WHEN country_primary = '美国' THEN 1 ELSE 0 END) AS us_total,
                    SUM(CASE WHEN country_primary = '中国' THEN 1 ELSE 0 END) AS cn_total,
                    MAX(publication_date) AS max_notable_date
                FROM dim_notable_models
            """)
            k_notable = cur.fetchone()

            cur.execute("""
                SELECT
                    COUNT(*) AS eci_total,
                    MAX(release_date) AS max_eci_date,
                    MAX(eci_score) AS max_eci,
                    MAX(CASE WHEN open_status = '闭源/API' THEN eci_score END) AS closed_sota,
                    MAX(CASE WHEN open_status = '开源权重' THEN eci_score END) AS open_sota
                FROM fact_eci_scores
            """)
            k_eci = cur.fetchone()

            cur.execute("""
                SELECT display_name, org_primary, eci_score, release_date
                FROM fact_eci_scores
                ORDER BY eci_score DESC LIMIT 1
            """)
            top_eci_row = cur.fetchone()

            cur.execute("""
                SELECT display_name, org_primary, eci_score, release_date
                FROM fact_eci_scores
                WHERE open_status = '开源权重'
                ORDER BY eci_score DESC LIMIT 1
            """)
            top_open_eci_row = cur.fetchone()

            cur.execute("""
                SELECT
                    COUNT(*) AS api_total,
                    SUM(CASE WHEN is_open_weight = 1 THEN 1 ELSE 0 END) AS api_open_total,
                    MAX(created_date) AS max_api_date,
                    MAX(context_length) AS max_ctx,
                    AVG(CASE WHEN is_free = 0 THEN input_price_per_1m END) AS avg_in,
                    AVG(CASE WHEN is_free = 0 THEN output_price_per_1m END) AS avg_out
                FROM fact_api_pricing
            """)
            k_api = cur.fetchone()

            # Median blended price (non-free)
            cur.execute("""
                SELECT blended_price_per_1m
                FROM fact_api_pricing
                WHERE is_free = 0 AND blended_price_per_1m > 0
                ORDER BY blended_price_per_1m
            """)
            prices = [float(r["blended_price_per_1m"]) for r in cur.fetchall()]
            median_blended = prices[len(prices) // 2] if prices else 0.0

            # 2. Yearly trend (2017-2026)
            cur.execute("""
                SELECT
                    pub_year AS year,
                    COUNT(*) AS total,
                    SUM(CASE WHEN open_status = '闭源/API' THEN 1 ELSE 0 END) AS closed,
                    SUM(CASE WHEN open_status = '开源权重' THEN 1 ELSE 0 END) AS open_cnt,
                    SUM(CASE WHEN open_status = '未披露' THEN 1 ELSE 0 END) AS unknown_cnt,
                    MAX(log10_compute_flop) AS max_flop,
                    AVG(log10_compute_flop) AS avg_flop,
                    MAX(log10_parameters) AS max_params
                FROM dim_notable_models
                WHERE pub_year BETWEEN 2017 AND 2026
                GROUP BY pub_year
                ORDER BY pub_year ASC
            """)
            yearly_trend = [
                {
                    "year": int(r["year"]),
                    "total": int(r["total"]),
                    "closed": int(r["closed"]),
                    "open": int(r["open_cnt"]),
                    "unknown": int(r["unknown_cnt"]),
                    "max_flop": rnum(r["max_flop"], 2),
                    "avg_flop": rnum(r["avg_flop"], 2),
                    "max_params": rnum(r["max_params"], 2),
                }
                for r in cur.fetchall()
            ]

            # 3. ECI Monthly Frontier Curve (cumulative running max for closed vs open)
            cur.execute("""
                SELECT
                    DATE_FORMAT(release_date, '%Y-%m') AS ym,
                    open_status,
                    MAX(eci_score) AS max_score
                FROM fact_eci_scores
                WHERE release_date IS NOT NULL
                GROUP BY ym, open_status
                ORDER BY ym ASC
            """)
            ym_map = {}
            for r in cur.fetchall():
                ym = r["ym"]
                ym_map.setdefault(ym, {"closed": None, "open": None})
                if r["open_status"] == "闭源/API":
                    ym_map[ym]["closed"] = float(r["max_score"])
                elif r["open_status"] == "开源权重":
                    ym_map[ym]["open"] = float(r["max_score"])

            eci_frontier = []
            run_closed = None
            run_open = None
            for ym in sorted(ym_map.keys()):
                c = ym_map[ym]["closed"]
                o = ym_map[ym]["open"]
                if c is not None:
                    run_closed = max(run_closed, c) if run_closed is not None else c
                if o is not None:
                    run_open = max(run_open, o) if run_open is not None else o
                eci_frontier.append({
                    "ym": ym,
                    "closed_sota": rnum(run_closed, 1),
                    "open_sota": rnum(run_open, 1),
                    "gap": rnum(run_closed - run_open, 1) if (run_closed is not None and run_open is not None) else None,
                })

            # 4. ECI Leaderboard (Top 100 by ECI score DESC)
            cur.execute("""
                SELECT display_name, org_primary, country_primary, open_status,
                       release_date, eci_score, eci_ci_low, eci_ci_high
                FROM fact_eci_scores
                ORDER BY eci_score DESC
                LIMIT 120
            """)
            eci_leaderboard = [
                {
                    "name": r["display_name"],
                    "org": r["org_primary"],
                    "country": r["country_primary"],
                    "open_status": r["open_status"],
                    "date": r["release_date"].isoformat() if r["release_date"] else "",
                    "score": rnum(r["eci_score"], 1),
                    "ci_low": rnum(r["eci_ci_low"], 1),
                    "ci_high": rnum(r["eci_ci_high"], 1),
                }
                for r in cur.fetchall()
            ]

            # 5. Benchmarks Summary + Top 15 models per benchmark
            cur.execute("""
                SELECT b.benchmark_code, b.benchmark_name, b.benchmark_cn_name,
                       b.benchmark_category, b.score_unit, b.description,
                       COUNT(s.score_id) AS cnt, MAX(s.score) AS top_score
                FROM dim_benchmarks b
                LEFT JOIN fact_benchmark_scores s ON b.benchmark_code = s.benchmark_code
                GROUP BY b.benchmark_code, b.benchmark_name, b.benchmark_cn_name,
                         b.benchmark_category, b.score_unit, b.description
                ORDER BY b.in_eci DESC, top_score DESC
            """)
            benchmarks = []
            for b in cur.fetchall():
                bcode = b["benchmark_code"]
                cur.execute("""
                    SELECT display_name, org_primary, open_status, release_date, score
                    FROM fact_benchmark_scores
                    WHERE benchmark_code = %s
                    ORDER BY score DESC
                    LIMIT 15
                """, (bcode,))
                top_rows = [
                    {
                        "name": x["display_name"],
                        "org": x["org_primary"],
                        "open_status": x["open_status"],
                        "date": x["release_date"].isoformat() if x["release_date"] else "",
                        "score": rnum(x["score"], 1),
                    }
                    for x in cur.fetchall()
                ]
                benchmarks.append({
                    "code": bcode,
                    "name": b["benchmark_name"],
                    "cn_name": b["benchmark_cn_name"],
                    "category": b["benchmark_category"],
                    "unit": b["score_unit"],
                    "desc": b["description"],
                    "count": int(b["cnt"] or 0),
                    "top_score": rnum(b["top_score"], 1),
                    "top_model": top_rows[0]["name"] if top_rows else "-",
                    "top_org": top_rows[0]["org"] if top_rows else "-",
                    "leaders": top_rows,
                })

            # 6. API Pricing by Org (Top 16 orgs with >= 2 paid models)
            cur.execute("""
                SELECT
                    org_primary AS org,
                    COUNT(*) AS cnt,
                    AVG(CASE WHEN is_free = 0 THEN input_price_per_1m END) AS avg_in,
                    AVG(CASE WHEN is_free = 0 THEN output_price_per_1m END) AS avg_out,
                    AVG(CASE WHEN is_free = 0 THEN blended_price_per_1m END) AS avg_blend,
                    MAX(context_length) AS max_ctx
                FROM fact_api_pricing
                GROUP BY org_primary
                HAVING cnt >= 3 AND avg_out IS NOT NULL
                ORDER BY cnt DESC
                LIMIT 16
            """)
            api_org_pricing = [
                {
                    "org": r["org"],
                    "count": int(r["cnt"]),
                    "avg_in": rnum(r["avg_in"], 2),
                    "avg_out": rnum(r["avg_out"], 2),
                    "avg_blend": rnum(r["avg_blend"], 2),
                    "max_ctx": int(r["max_ctx"] or 0),
                }
                for r in cur.fetchall()
            ]

            # 7. Live API Models (newest first, up to 250)
            cur.execute("""
                SELECT model_name, org_primary, open_status, created_date,
                       context_length, modality, input_price_per_1m,
                       output_price_per_1m, blended_price_per_1m, is_free
                FROM fact_api_pricing
                ORDER BY created_date DESC, blended_price_per_1m ASC
                LIMIT 250
            """)
            api_models = [
                {
                    "name": r["model_name"],
                    "org": r["org_primary"],
                    "open_status": r["open_status"],
                    "date": r["created_date"].isoformat() if r["created_date"] else "",
                    "ctx": int(r["context_length"] or 0),
                    "modality": r["modality"] or "",
                    "in_1m": rnum(r["input_price_per_1m"], 3),
                    "out_1m": rnum(r["output_price_per_1m"], 3),
                    "blend_1m": rnum(r["blended_price_per_1m"], 3),
                    "is_free": int(r["is_free"] or 0),
                }
                for r in cur.fetchall()
            ]

            # 8. Country distribution (2017-2026)
            cur.execute("""
                SELECT
                    country_primary AS country,
                    COUNT(*) AS total,
                    SUM(CASE WHEN open_status = '开源权重' THEN 1 ELSE 0 END) AS open_cnt,
                    SUM(CASE WHEN open_status = '闭源/API' THEN 1 ELSE 0 END) AS closed_cnt
                FROM dim_notable_models
                WHERE pub_year >= 2017 AND country_primary != '其他/未披露'
                GROUP BY country_primary
                ORDER BY total DESC
                LIMIT 12
            """)
            country_dist = [
                {
                    "country": r["country"],
                    "total": int(r["total"]),
                    "open": int(r["open_cnt"]),
                    "closed": int(r["closed_cnt"]),
                }
                for r in cur.fetchall()
            ]

            # 9. Top Organizations (2017-2026)
            cur.execute("""
                SELECT
                    org_primary AS org,
                    MAX(country_primary) AS country,
                    COUNT(*) AS total,
                    SUM(CASE WHEN open_status = '开源权重' THEN 1 ELSE 0 END) AS open_cnt,
                    SUM(CASE WHEN is_frontier = 1 THEN 1 ELSE 0 END) AS frontier_cnt
                FROM dim_notable_models
                WHERE pub_year >= 2017 AND org_primary != 'Other'
                GROUP BY org_primary
                ORDER BY total DESC
                LIMIT 18
            """)
            org_dist = [
                {
                    "org": r["org"],
                    "country": r["country"],
                    "total": int(r["total"]),
                    "open": int(r["open_cnt"]),
                    "frontier": int(r["frontier_cnt"]),
                }
                for r in cur.fetchall()
            ]

        payload = {
            "meta": {
                "updated_at": datetime.datetime.now().strftime("%Y-%m-%d %H:%M"),
                "latest_notable_date": k_notable["max_notable_date"].isoformat() if k_notable["max_notable_date"] else "",
                "latest_eci_date": k_eci["max_eci_date"].isoformat() if k_eci["max_eci_date"] else "",
                "latest_api_date": k_api["max_api_date"].isoformat() if k_api["max_api_date"] else "",
                "sources": ["Epoch AI Notable Models", "Epoch Capabilities Index (ECI) & 15 Benchmarks", "OpenRouter Live API"],
            },
            "kpi": {
                "notable_total": int(k_notable["notable_total"] or 0),
                "frontier_total": int(k_notable["frontier_total"] or 0),
                "open_pct": rnum(100.0 * float(k_notable["open_total"] or 0) / max(1, int(k_notable["notable_total"] or 1)), 1),
                "us_total": int(k_notable["us_total"] or 0),
                "cn_total": int(k_notable["cn_total"] or 0),
                "eci_total": int(k_eci["eci_total"] or 0),
                "max_eci": rnum(k_eci["max_eci"], 1),
                "closed_sota": rnum(k_eci["closed_sota"], 1),
                "open_sota": rnum(k_eci["open_sota"], 1),
                "sota_gap": rnum((k_eci["closed_sota"] or 0) - (k_eci["open_sota"] or 0), 1),
                "top_eci_model": top_eci_row["display_name"] if top_eci_row else "-",
                "top_eci_org": top_eci_row["org_primary"] if top_eci_row else "-",
                "top_open_model": top_open_eci_row["display_name"] if top_open_eci_row else "-",
                "top_open_org": top_open_eci_row["org_primary"] if top_open_eci_row else "-",
                "api_total": int(k_api["api_total"] or 0),
                "api_open_pct": rnum(100.0 * float(k_api["api_open_total"] or 0) / max(1, int(k_api["api_total"] or 1)), 1),
                "median_blended_1m": rnum(median_blended, 2),
                "avg_in_1m": rnum(k_api["avg_in"], 2),
                "avg_out_1m": rnum(k_api["avg_out"], 2),
                "max_ctx_k": int(round((k_api["max_ctx"] or 0) / 1000)),
            },
            "yearly_trend": yearly_trend,
            "eci_frontier": eci_frontier,
            "eci_leaderboard": eci_leaderboard,
            "benchmarks": benchmarks,
            "api_org_pricing": api_org_pricing,
            "api_models": api_models,
            "country_dist": country_dist,
            "org_dist": org_dist,
        }
        OUT_PATH.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"[OK] Exported {OUT_PATH} ({OUT_PATH.stat().st_size:,} bytes)")
    finally:
        conn.close()


if __name__ == "__main__":
    main()
