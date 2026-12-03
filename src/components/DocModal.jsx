import { useRef, useState } from 'react';
import { Download, Printer, CircleCheck } from 'lucide-react';
import { Dialog } from './ui';
import InvoiceDoc from './InvoiceDoc';
import { useLang } from '../i18n/LangContext';
import { downloadPdf, printElement } from '../utils/pdf';

/** Shows an invoice / receipt with Download PDF and Print actions. */
export default function DocModal({ open, onClose, type, data, successText }) {
  const { t } = useLang();
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  if (!data) return null;
  const no = type === 'booking' ? data.invoiceNo : data.receiptNo;
  const file = `${no}_${data.name.replace(/\s+/g, '_')}.pdf`;

  const download = async () => {
    setBusy(true);
    try { await downloadPdf(ref.current, file); } finally { setBusy(false); }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      wide
      title={`${type === 'booking' ? t('invoice') : t('receipt')} ${no}`}
      description={data.name}
      footer={
        <>
          <button className="btn" onClick={onClose}>{t('close')}</button>
          <button className="btn" onClick={() => printElement(ref.current)}><Printer />{t('print')}</button>
          <button className="btn btn-primary" onClick={download} disabled={busy}><Download />{busy ? '...' : t('downloadPdf')}</button>
        </>
      }
    >
      {successText && <div className="alert alert-success mb"><CircleCheck />{successText}</div>}
      <div className="doc-wrap">
        <InvoiceDoc ref={ref} type={type} data={data} />
      </div>
    </Dialog>
  );
}
