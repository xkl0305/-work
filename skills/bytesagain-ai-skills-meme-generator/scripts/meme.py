#!/usr/bin/env python3
"""Meme Generator - generate meme text captions and templates (Python port)."""
import hashlib
import sys

FORMATS = [
    ("Drake", "Top: Thing you dislike\nBottom: Thing you prefer"),
    (
        "Distracted Boyfriend",
        "Boyfriend: You\nGirlfriend: What you should do\nOther: What you actually do",
    ),
    ("Change My Mind", "[Your controversial opinion]. Change my mind."),
    ("This is Fine", "Everything is on fire but [situation] is fine"),
    ("Always Has Been", "Wait, it is all [thing]?\nAlways has been."),
    (
        "Expanding Brain",
        "Small brain: [basic]\nMedium: [better]\nGalaxy: [absurd genius]",
    ),
    ("One Does Not Simply", "One does not simply [difficult task]"),
    ("Surprised Pikachu", "[Does obvious thing]\n[Obvious consequence happens]\n:O"),
]


def show_templates(arg):
    if arg and arg.isdigit():
        idx = int(arg) - 1
        if 0 <= idx < len(FORMATS):
            name, fmt = FORMATS[idx]
            print("  {}".format(name))
            print("  " + fmt.replace("\n", "\n  "))
    else:
        print("  Meme Templates:")
        for i, (name, _) in enumerate(FORMATS, 1):
            print("  {}. {}".format(i, name))
        print("\n  Usage: template <number>")


def generate(topic):
    seed = int(hashlib.md5(topic.encode()).hexdigest()[:8], 16)
    name, fmt = FORMATS[seed % len(FORMATS)]
    print("  Meme for: {}".format(topic))
    print("  Format: {}".format(name))
    print("  ---")
    print("  Fill in:")
    print("  " + fmt.replace("\n", "\n  "))


def captions(topic):
    ideas = [
        "Nobody:\nAbsolutely nobody:\nMe: {}".format(topic),
        "Me: I should sleep early\nAlso me at 3am: {}".format(topic),
        "Expectation: productive day\nReality: {}".format(topic),
        "{} be like: [insert chaos]".format(topic),
    ]
    print("  Caption ideas for {}:".format(topic))
    for idea in ideas:
        print("\n  > {}".format(idea))


def help_text():
    print(
        "Meme Generator\n"
        "  template [num]    — Browse/view meme formats\n"
        "  generate <topic>  — Suggest format for topic\n"
        "  caption <topic>   — Generate caption ideas"
    )


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else "help"
    arg = sys.argv[2] if len(sys.argv) > 2 else ""
    if cmd == "template":
        show_templates(arg)
    elif cmd == "generate":
        generate(arg if arg else "programming")
    elif cmd == "caption":
        captions(arg if arg else "topic")
    elif cmd == "help":
        help_text()
    else:
        print("Unknown: " + cmd)
    print("\nPowered by BytesAgain | bytesagain.com")


if __name__ == "__main__":
    main()
