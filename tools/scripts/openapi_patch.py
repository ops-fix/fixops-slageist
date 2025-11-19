#!/usr/bin/env python3
"""
Purpose: Patch an OpenAPI document (YAML/JSON) to enforce certain governance fields (contact, license, version).
Usage:
  openapi_patch.py --in openapi.yaml --out openapi.patched.yaml --contact "Ops <ops@example.com>" --license "Apache-2.0" --version "1.0.1"
"""
import argparse, sys, json, yaml, os

def main():
  try:
    p = argparse.ArgumentParser()
    p.add_argument("--in", dest="inp", required=True)
    p.add_argument("--out", dest="out", required=True)
    p.add_argument("--contact", default=None)
    p.add_argument("--license", default=None)
    p.add_argument("--version", default=None)
    args = p.parse_args()

    # Check input file exists
    if not os.path.exists(args.inp):
      print(f"ERROR: Input file not found: {args.inp}", file=sys.stderr)
      print(f"Please ensure the file exists at the specified path.", file=sys.stderr)
      sys.exit(1)

    if not os.access(args.inp, os.R_OK):
      print(f"ERROR: Permission denied reading file: {args.inp}", file=sys.stderr)
      sys.exit(1)

    # Ensure output directory exists
    out_dir = os.path.dirname(args.out)
    if out_dir and not os.path.exists(out_dir):
      try:
        os.makedirs(out_dir, exist_ok=True)
        print(f"Created output directory: {out_dir}")
      except Exception as e:
        print(f"ERROR: Failed to create output directory: {out_dir}", file=sys.stderr)
        print(f"Error: {e}", file=sys.stderr)
        sys.exit(1)

    # Read and parse input file
    try:
      with open(args.inp, "r", encoding="utf-8") as f:
        content = f.read()
        # try YAML first
        try:
          doc = yaml.safe_load(content)
        except yaml.YAMLError as ye:
          # Try JSON
          try:
            doc = json.loads(content)
          except json.JSONDecodeError as je:
            print(f"ERROR: Failed to parse input file as YAML or JSON: {args.inp}", file=sys.stderr)
            print(f"YAML Error: {ye}", file=sys.stderr)
            print(f"JSON Error: {je}", file=sys.stderr)
            sys.exit(1)
    except Exception as e:
      print(f"ERROR: Failed to read input file: {args.inp}", file=sys.stderr)
      print(f"Error: {e}", file=sys.stderr)
      sys.exit(1)

    # Validate document structure
    if not isinstance(doc, dict):
      print(f"ERROR: Input file must contain a YAML/JSON object, got {type(doc).__name__}", file=sys.stderr)
      sys.exit(1)

    # Patch document
    if "info" not in doc: doc["info"] = {}
    if args.version: doc["info"]["version"] = args.version
    if args.contact:
      if "contact" not in doc["info"]: doc["info"]["contact"] = {}
      doc["info"]["contact"]["name"] = args.contact
    if args.license:
      if "license" not in doc["info"]: doc["info"]["license"] = {}
      doc["info"]["license"]["name"] = args.license

    # Write output file
    try:
      with open(args.out, "w", encoding="utf-8") as f:
        if args.out.endswith(".json"):
          json.dump(doc, f, indent=2, ensure_ascii=False)
        else:
          yaml.safe_dump(doc, f, sort_keys=False, allow_unicode=True)
      print(f"Successfully patched OpenAPI document: {args.out}")
    except Exception as e:
      print(f"ERROR: Failed to write output file: {args.out}", file=sys.stderr)
      print(f"Error: {e}", file=sys.stderr)
      sys.exit(1)

  except KeyboardInterrupt:
    print("\nOperation cancelled by user", file=sys.stderr)
    # Exit code 130 is conventional for SIGINT (Ctrl+C) on Unix-like systems
    sys.exit(130)
  except Exception as e:
    print(f"ERROR: Unexpected error: {e}", file=sys.stderr)
    sys.exit(1)

if __name__ == "__main__":
  main()
