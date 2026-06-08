import { useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PdfViewerProps {
  url: string;
}

export function PdfViewer({ url }: PdfViewerProps) {
  const [numPages, setNumPages] = useState<number>();
  const [pageNumber, setPageNumber] = useState<number>(1);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
  }

  return (
    <div className="flex flex-col h-full w-full bg-slate-100 overflow-auto items-center py-4">
      <Document file={url} onLoadSuccess={onDocumentLoadSuccess} className="shadow-lg">
        <Page pageNumber={pageNumber} renderTextLayer={false} renderAnnotationLayer={false} />
      </Document>
      {numPages && (
        <div className="fixed bottom-10 bg-slate-800 text-white px-4 py-2 rounded-full font-medium shadow-xl flex items-center gap-4">
          <button 
            disabled={pageNumber <= 1} 
            onClick={() => setPageNumber(p => p - 1)}
            className="disabled:opacity-50"
          >
            Prev
          </button>
          <span>{pageNumber} / {numPages}</span>
          <button 
            disabled={pageNumber >= numPages} 
            onClick={() => setPageNumber(p => p + 1)}
            className="disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
