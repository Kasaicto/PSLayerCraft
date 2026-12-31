#!/usr/bin/env python3
"""Execute an ExtendScript (.jsx) file through local Photoshop COM.

Usage: python run_jsx.py <path-to-script.jsx>
Requires: pywin32, Adobe Photoshop running on Windows.
"""
import sys
import win32com.client

def main():
    if len(sys.argv) != 2:
        print("Usage: python run_jsx.py <path-to-script.jsx>", file=sys.stderr)
        return 2
    app = win32com.client.Dispatch("Photoshop.Application")
    with open(sys.argv[1], encoding="utf-8") as f:
        jsx = f.read()
    result = app.DoJavaScript(jsx)
    if result is not None:
        print(result)
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
