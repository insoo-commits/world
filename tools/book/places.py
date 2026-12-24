import sys, json, io
from pypdf import PdfReader, PdfWriter
f = sys.argv[1]; r = PdfReader(f)
ids = {p.indirect_reference.idnum: i + 1 for i, p in enumerate(r.pages)}
print(json.dumps({"n": len(r.pages), "at": {k.lstrip('/'): ids[d.raw_get('/Page').idnum] for k, d in r.named_destinations.items()}}))
if len(sys.argv) > 2:
    w = PdfWriter(clone_from=r); w.compress_identical_objects(remove_duplicates=True, remove_unreferenced=True)
    for p in w.pages: p.compress_content_streams()
    w.write(f)
