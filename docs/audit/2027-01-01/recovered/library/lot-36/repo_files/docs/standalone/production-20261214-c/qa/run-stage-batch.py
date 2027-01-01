"""Exercise each new scene through the UI in an independent browser process."""
import argparse
import json
import os
import subprocess
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("--register", required=True)
parser.add_argument("--prefix", required=True)
args = parser.parse_args()
register = json.loads(Path(args.register).read_text())
stages = [asset for asset in register["assets"] if asset["kind"] == "stage_scenery"]
for index, stage in enumerate(stages):
    environment = dict(os.environ, INFERNAL_QA_REGISTER=args.register,
                       INFERNAL_QA_START="0", INFERNAL_QA_LIMIT="0",
                       INFERNAL_QA_RUN=f"{args.prefix}-stage-{index:02}",
                       INFERNAL_QA_EXTRA_STAGES="1",
                       INFERNAL_QA_STAGE_START=str(index), INFERNAL_QA_STAGE_LIMIT="1")
    result = subprocess.run(["node", "docs/standalone/production-20261214-c/qa/browser-review.mjs"],
                            env=environment, timeout=180)
    print(json.dumps({"stage": stage["id"], "exitCode": result.returncode}), flush=True)
    if result.returncode:
        raise SystemExit(result.returncode)
