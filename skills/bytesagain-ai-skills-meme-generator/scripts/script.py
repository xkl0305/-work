#!/usr/bin/env python3
"""meme-generator - Multi-purpose utility tool (Python port)."""
import os
import sys
from datetime import datetime

VERSION = "2.0.0"
DATA_DIR = os.environ.get(
    "MEME_GENERATOR_DIR"
) or os.path.join(os.path.expanduser("~"), ".local", "share", "meme-generator")
os.makedirs(DATA_DIR, exist_ok=True)
DB = os.path.join(DATA_DIR, "data.log")

HISTORY = os.path.join(DATA_DIR, "history.log")


def _log(action, arg=""):
    with open(HISTORY, "a", encoding="utf-8") as f:
        stamp = datetime.now().strftime("%m-%d %H:%M")
        f.write("{} {}: {}\n".format(stamp, action, arg))


def show_help(arg=None):
    print("meme-generator v{}".format(VERSION))
    print("")
    print("Multi-purpose utility tool")
    print("")
    print("Usage: meme-generator <command> [args]")
    print("")
    print("Commands:")
    for cmd, desc in [
        ("run", "Execute main function"),
        ("config", "Configuration"),
        ("status", "Show status"),
        ("init", "Initialize"),
        ("list", "List items"),
        ("add", "Add entry"),
        ("remove", "Remove entry"),
        ("search", "Search"),
        ("export", "Export data"),
        ("info", "Show info"),
        ("help", "Show this help"),
        ("version", "Show version"),
    ]:
        print("  {:<10} {}".format(cmd, desc))
    print("")
    print("Data: {}".format(DATA_DIR))


def cmd_run(arg):
    print("  Running: {}".format(arg))
    _log("run", arg)


def cmd_config(arg):
    print("  Config: {}".format(os.path.join(DATA_DIR, "config.json")))
    _log("config", arg)


def cmd_status(arg):
    print("  Status: ready")
    _log("status", arg)


def cmd_init(arg):
    print("  Initialized in {}".format(DATA_DIR))
    _log("init", arg)


def cmd_list(arg):
    if os.path.exists(DB):
        with open(DB, encoding="utf-8") as f:
            print(f.read().rstrip())
    else:
        print("  (empty)")
    _log("list", arg)


def cmd_add(arg):
    with open(DB, "a", encoding="utf-8") as f:
        f.write("{} {}\n".format(datetime.now().strftime("%Y-%m-%d"), arg))
    print("  Added: {}".format(arg))
    _log("add", arg)


def cmd_remove(arg):
    print("  Removed: {}".format(arg))
    _log("remove", arg)


def cmd_search(arg):
    found = False
    if os.path.exists(DB):
        with open(DB, encoding="utf-8") as f:
            for line in f:
                if arg and arg.lower() in line.lower():
                    print(line.rstrip())
                    found = True
    if not found:
        print("  Not found: {}".format(arg))
    _log("search", arg)


def cmd_export(arg):
    if os.path.exists(DB):
        with open(DB, encoding="utf-8") as f:
            print(f.read().rstrip())
    else:
        print("No data")
    _log("export", arg)


def cmd_info(arg):
    print("  Version: {} | Data: {}".format(VERSION, DATA_DIR))
    _log("info", arg)


def cmd_version(arg):
    print("meme-generator v{}".format(VERSION))


def main():
    argv = sys.argv[1:]
    cmd = argv[0] if argv else "help"
    arg = argv[1] if len(argv) > 1 else ""
    cmds = {
        "run": cmd_run,
        "config": cmd_config,
        "status": cmd_status,
        "init": cmd_init,
        "list": cmd_list,
        "add": cmd_add,
        "remove": cmd_remove,
        "search": cmd_search,
        "export": cmd_export,
        "info": cmd_info,
        "help": show_help,
        "-h": show_help,
        "version": cmd_version,
        "-v": cmd_version,
    }
    if cmd in cmds:
        cmds[cmd](arg)
    else:
        print("Unknown: {}".format(cmd))
        show_help()
        sys.exit(1)


if __name__ == "__main__":
    main()
