"""Nén hàng loạt PDF "Đáp án chép tay" xuống dưới 5 MB bằng Ghostscript (/printer).

Cách dùng:
    python scripts/compress_pdf.py "D:/HocLieu" [--limit-mb 5] [--dry-run]

Chỉ xử lý file có chữ "đáp án chép tay" trong tên và nặng hơn giới hạn.
File gốc được giữ lại dưới tên <tên>.original.pdf trước khi thay bằng bản nén.
"""
import argparse
import os
import platform
import shutil
import subprocess
import sys
import unicodedata

KEYWORD = "đáp án chép tay"


def norm(s: str) -> str:
    return unicodedata.normalize("NFC", s).lower()


def find_gs():
    names = ["gswin64c", "gswin32c", "gs"] if platform.system() == "Windows" else ["gs"]
    for n in names:
        if shutil.which(n):
            return n
    return None


def compress(gs, src, dst):
    subprocess.run(
        [
            gs, "-sDEVICE=pdfwrite", "-dCompatibilityLevel=1.5",
            "-dPDFSETTINGS=/printer", "-dNOPAUSE", "-dQUIET", "-dBATCH",
            f"-sOutputFile={dst}", src,
        ],
        check=True,
    )


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("root", help="Thư mục học liệu cần quét")
    ap.add_argument("--limit-mb", type=float, default=5.0)
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    gs = find_gs()
    if not gs:
        print("[LỖI] Chưa cài đặt Ghostscript trên hệ thống!")
        return 1

    limit = args.limit_mb * 1024 * 1024
    done = skipped = 0
    for folder, _, files in os.walk(args.root):
        for name in files:
            if not name.lower().endswith(".pdf") or ".original" in name.lower():
                continue
            if KEYWORD not in norm(name):
                continue
            path = os.path.join(folder, name)
            size = os.path.getsize(path)
            if size <= limit:
                skipped += 1
                continue
            print(f"Nén: {name} ({size / 1e6:.1f} MB)")
            if args.dry_run:
                continue
            tmp = path + ".tmp.pdf"
            try:
                compress(gs, path, tmp)
            except subprocess.CalledProcessError:
                print(f"  [LỖI] Ghostscript không nén được {name}")
                if os.path.exists(tmp):
                    os.remove(tmp)
                continue
            new_size = os.path.getsize(tmp)
            if new_size >= size:
                os.remove(tmp)
                print("  Bản nén không nhỏ hơn, giữ nguyên.")
                continue
            os.replace(path, path[:-4] + ".original.pdf")
            os.replace(tmp, path)
            print(f"  -> {new_size / 1e6:.1f} MB")
            done += 1
    print(f"Xong: nén {done} file, bỏ qua {skipped} file đã đủ nhẹ.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
