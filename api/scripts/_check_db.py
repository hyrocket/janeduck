"""DB 상태 확인 — user_cards, writing_attempts 데이터 존재 여부"""
import asyncio, asyncpg, os, sys, json
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).parent.parent.parent / ".env.local", override=False)
load_dotenv(Path(__file__).parent.parent.parent / ".env", override=False)

async def run():
    conn = await asyncpg.connect(os.environ["DATABASE_URL"])

    # 1. user_cards rows
    uc = await conn.fetch("SELECT user_id, card_id, mastery_level, writing_attempts_count, last_self_eval_rating FROM user_cards LIMIT 10")
    print(f"\n=== user_cards ({len(uc)} rows) ===")
    for r in uc:
        print(f"  user={str(r['user_id'])[:8]}... card={str(r['card_id'])[:8]}... mastery={r['mastery_level']} writes={r['writing_attempts_count']} self_eval={r['last_self_eval_rating']}")

    # 2. writing_attempts rows
    wa = await conn.fetch("SELECT id, user_id, card_id, ai_score, writing_rating, created_at FROM writing_attempts ORDER BY created_at DESC LIMIT 10")
    print(f"\n=== writing_attempts ({len(wa)} rows, latest 10) ===")
    for r in wa:
        print(f"  {r['created_at'].strftime('%m-%d %H:%M')} score={r['ai_score']} rating={r['writing_rating']}")

    # 3. writing_attempts columns
    cols = await conn.fetch(
        "SELECT column_name, data_type FROM information_schema.columns WHERE table_name='writing_attempts' ORDER BY ordinal_position"
    )
    print(f"\n=== writing_attempts columns ===")
    print("  " + ", ".join(r["column_name"] for r in cols))

    # 4. user_cards columns
    uc_cols = await conn.fetch(
        "SELECT column_name FROM information_schema.columns WHERE table_name='user_cards' ORDER BY ordinal_position"
    )
    print(f"\n=== user_cards columns ===")
    print("  " + ", ".join(r["column_name"] for r in uc_cols))

    await conn.close()

asyncio.run(run())
