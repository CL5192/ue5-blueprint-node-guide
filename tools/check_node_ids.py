import re
import glob


def main() -> None:
    ids: dict[str, str] = {}
    dups: list[tuple[str, str, str]] = []
    files = sorted(glob.glob("data/*.js"))
    for f in files:
        with open(f, "r", encoding="utf-8") as fp:
            txt = fp.read()
        for node_id in re.findall(r"id:\s*'([^']+)'", txt):
            if node_id in ids:
                dups.append((node_id, ids[node_id], f))
            else:
                ids[node_id] = f

    print("modules", len(files), "ids", len(ids), "dups", len(dups))
    for node_id, a, b in dups[:200]:
        print("DUP", node_id)
        print(" -", a)
        print(" -", b)


if __name__ == "__main__":
    main()






