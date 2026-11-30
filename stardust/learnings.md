# Learnings — mainova.de replica

- Per-cluster localize-links over scratch copies leaves cross-cluster links absolute: run localize-links once over the WHOLE tree after the last cluster (127 links in 33 pages here).
- Chrome documents authored by the foundation linked 110 uncaptured targets root-relative, all 404 on the new origin; verify.mjs checks pages only. A GET audit over the nav/footer documents and their variants belongs in E2 from the start; keep /nav and /footer under content/ so the tree tools see them.
- A coverage row whose path differs from the delivered path (path-safety rename) reads as not live; record the delivered path on the row and the source path in the redirects sheet.
- A dynamics replay right after publish read 0 on late-loading pages; a re-run passed 13/13. Re-run once before reading a dom-count failure as a defect.
- deploy-batch can hit a transient about:error on image ingestion; the same command re-drives only the failed page.
