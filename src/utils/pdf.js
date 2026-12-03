import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

// Renders the given element as an image into an A4 PDF.
// Using an image keeps Gujarati text perfectly shaped in the PDF.
export async function downloadPdf(element, filename) {
  if (document.fonts?.ready) await document.fonts.ready;
  const canvas = await html2canvas(element, { scale: 2, backgroundColor: '#ffffff', useCORS: true });
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const margin = 8;
  let w = pageW - margin * 2;
  let h = (canvas.height * w) / canvas.width;
  if (h > pageH - margin * 2) {
    h = pageH - margin * 2;
    w = (canvas.width * h) / canvas.height;
  }
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', (pageW - w) / 2, margin, w, h);
  pdf.save(filename);
}

export function printElement(element) {
  const holder = document.createElement('div');
  holder.id = 'print-root';
  holder.appendChild(element.cloneNode(true));
  document.body.appendChild(holder);
  document.body.classList.add('printing');
  const cleanup = () => {
    document.body.classList.remove('printing');
    holder.remove();
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);
  setTimeout(() => window.print(), 50);
}
