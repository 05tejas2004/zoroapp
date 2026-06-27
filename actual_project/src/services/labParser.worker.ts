// ─────────────────────────────────────────────────────────────────────────────
// labParser.worker.ts — Web Worker for off-main-thread lab report parsing
//
// Handles:
//   • Heavy OCR processing (Tesseract.js already creates its own workers,
//     but this worker manages the orchestration, multi-page batching, and
//     memory management)
//   • Large PDF processing page-by-page to keep memory under 300MB
//   • Returning progressive results as pages are processed
//
// Communication protocol:
//   → postMessage({ type: 'process', payload: { /* ... */ } })
//   ← postMessage({ type: 'progress', payload: { page, total, values } })
//   ← postMessage({ type: 'complete', payload: LabParseResult })
//   ← postMessage({ type: 'error', payload: { message } })
// ─────────────────────────────────────────────────────────────────────────────

// We use the standard Vite-compatible worker pattern.
// pdfjs-dist and tesseract.js are imported dynamically within messages.

interface WorkerRequest {
  type: 'process_pages';
  payload: {
    /** ArrayBuffer of the PDF file. */
    pdfBuffer: ArrayBuffer;
    /** Page numbers to process (0-indexed). */
    pageNumbers: number[];
  };
}

interface WorkerCancel {
  type: 'cancel';
}

type WorkerMessage = WorkerRequest | WorkerCancel;

let cancelled = false;

self.onmessage = async (e: MessageEvent<WorkerMessage>) => {
  const msg = e.data;

  if (msg.type === 'cancel') {
    cancelled = true;
    return;
  }

  if (msg.type === 'process_pages') {
    cancelled = false;
    const { pdfBuffer, pageNumbers } = msg.payload;

    try {
      // Dynamically import pdfjs in the worker context
      // @ts-ignore - pdfjs-dist legacy build
      const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');
      const pdfjsWorker = await import('pdfjs-dist/legacy/build/pdf.worker.mjs?url');
      pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker.default;

      const pdf = await pdfjsLib.getDocument({ data: pdfBuffer.slice(0) }).promise;
      const total = Math.min(pageNumbers.length, pdf.numPages);
      const allItems: Array<{ text: string; x: number; y: number; width: number; height: number; pageNum: number }> = [];

      for (let i = 0; i < total; i++) {
        if (cancelled) {
          self.postMessage({ type: 'cancelled' });
          return;
        }

        const pageNum = pageNumbers[i];
        const page = await pdf.getPage(pageNum);
        const content = await page.getTextContent();

        // Extract positioned text items
        for (const item of content.items) {
          const ti = item as any;
          if (ti.str && ti.str.trim()) {
            const transform = ti.transform || [];
            allItems.push({
              text: ti.str,
              x: transform[4] || 0,
              y: transform[5] || 0,
              width: ti.width || 0,
              height: ti.height || 0,
              pageNum,
            });
          }
        }

        // Report progress after each page
        self.postMessage({
          type: 'progress',
          payload: {
            page: i + 1,
            total,
            itemsCount: allItems.length,
          },
        });

        // Memory management: allow GC between pages
        (page as any).cleanup();
      }

      (pdf as any).cleanup();

      self.postMessage({
        type: 'complete',
        payload: {
          items: allItems,
          rawText: allItems.map(i => i.text).join(' '),
        },
      });
    } catch (err) {
      self.postMessage({
        type: 'error',
        payload: { message: (err as Error).message || 'Worker processing failed' },
      });
    }
  }
};
