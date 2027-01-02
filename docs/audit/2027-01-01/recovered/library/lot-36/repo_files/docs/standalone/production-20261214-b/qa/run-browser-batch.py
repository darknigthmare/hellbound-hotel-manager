"""Run each visual case in a fresh Chromium process to bound decoded-image memory."""
import argparse
import json
import os
import subprocess
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("--register", required=True)
parser.add_argument("--prefix", required=True)
parser.add_argument("--start", type=int, default=0)
parser.add_argument("--limit", type=int)
parser.add_argument("--stages", action="store_true")
args = parser.parse_args()
register = json.loads(Path(args.register).read_text())
appearances = [asset for asset in register["assets"] if asset["kind"] in ("character_base", "support_base", "enemy_base", "costume_base")]
end = min(len(appearances), args.start + args.limit) if args.limit is not None else len(appearances)
for index in range(args.start, end):
    environment = dict(os.environ, INFERNAL_QA_REGISTER=args.register,
                       INFERNAL_QA_START=str(index), INFERNAL_QA_LIMIT="1",
                       INFERNAL_QA_RUN=f"{args.prefix}-{index:02}",
                       INFERNAL_QA_EXTRA_STAGES="1" if args.stages and index == end - 1 else "0")
    result = subprocess.run(["node", "docs/standalone/production-20261214-b/qa/browser-review.mjs"],
                            env=environment, timeout=180)
    print(json.dumps({"asset": appearances[index]["id"], "exitCode": result.returncode}), flush=True)
    if result.returncode:
        raise SystemExit(result.returncode)
