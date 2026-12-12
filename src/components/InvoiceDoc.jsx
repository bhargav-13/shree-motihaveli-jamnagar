import { forwardRef } from 'react';
import { useStore } from '../store/StoreContext';
import { amountInWords, fmtDateTime, inr } from '../utils/format';
import translations from '../i18n/translations';

const en = translations.en;
const gu = translations.gu;
const Bi = ({ k }) => (
  <>
    {en[k]} <span className="inv-gu">/ {gu[k]}</span>
  </>
);

/** Printable A4 invoice (tent booking) or receipt (bhet). Always bilingual. */
const InvoiceDoc = forwardRef(function InvoiceDoc({ type, data }, ref) {
  const { db } = useStore();
  const s = db.settings;
  const isBooking = type === 'booking';

  return (
    <div className="invoice" ref={ref}>
      <div className="inv-head">
        <div className="inv-org">
          <div className="inv-mark">શ્રી</div>
          <div>
            <div className="inv-trust">{s.trustName}</div>
            <div className="inv-trust-gu">{s.trustNameGu}</div>
            <div className="inv-addr">{s.address}<br />{s.phone}</div>
          </div>
        </div>
        <div className="inv-title">
          <div className="inv-type">{isBooking ? en.invoice : en.receipt}</div>
          <div className="inv-type-gu">{isBooking ? gu.invoice : gu.receipt}</div>
          <div className="inv-meta">
            <span className="k">{isBooking ? 'Invoice No.' : 'Receipt No.'}</span>
            <span className="v">{isBooking ? data.invoiceNo : data.receiptNo}</span>
            <span className="k">Date</span>
            <span className="v">{fmtDateTime(data.createdAt)}</span>
            {isBooking && (
              <>
                <span className="k">Yatri ID</span>
                <span className="v">{data.id}</span>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="inv-parties">
        <div>
          <div className="inv-label">{isBooking ? <Bi k="headName" /> : <Bi k="receivedFrom" />}</div>
          <div className="inv-name">{data.name}</div>
          <div>{[data.city, data.phone].filter(Boolean).join(' · ')}</div>
          {data.pan && <div>PAN: {data.pan}</div>}
        </div>
        <div>
          <div className="inv-label"><Bi k="paymentMode" /></div>
          <div className="strong">{en[data.payMode]}</div>
          {data.txnRef && <div>Ref: {data.txnRef}</div>}
        </div>
      </div>

      <table className="inv-table">
        <thead>
          <tr>
            <th style={{ width: 36 }}>#</th>
            <th>Description <span className="inv-gu">/ વિગત</span></th>
            <th className="r" style={{ width: 140 }}><Bi k="amount" /></th>
          </tr>
        </thead>
        <tbody>
          {isBooking ? (
            <tr>
              <td>1</td>
              <td>
                <div className="strong">{data.packageName} Paal Package <span className="inv-gu">/ {data.packageNameGu} પાલ પેકેજ</span></div>
                <div className="inv-desc-sub">
                  {data.tentPersons}-person paal for the full yatra <span className="inv-gu">/ સમગ્ર યાત્રા માટે {data.tentPersons} વ્યક્તિની પાલ</span>
                </div>
                <div className="inv-desc-sub">
                  <Bi k="familyMembers" />: {data.persons.map((p) => p.name).join(', ')}
                </div>
              </td>
              <td className="r">{inr(data.amount)}</td>
            </tr>
          ) : (
            <tr>
              <td>1</td>
              <td>
                <div className="strong">Seva Bhet – {en[data.purpose] || data.purpose} <span className="inv-gu">/ સેવા ભેટ – {gu[data.purpose] || data.purpose}</span></div>
              </td>
              <td className="r">{inr(data.amount)}</td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="inv-totals">
        <table>
          <tbody>
            <tr className="grand">
              <td><Bi k="total" /></td>
              <td className="r" style={{ textAlign: 'right' }}>{inr(data.amount)}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="inv-words">
        <div className="inv-label"><Bi k="amountWords" /></div>
        <div className="strong">{amountInWords(data.amount)}</div>
      </div>
      {!isBooking && data.pan && <div className="inv-80g">{en.note80g}</div>}

      <div className="inv-foot">
        <div className="inv-thanks">
          {en.thankYou}
          <div className="inv-gu">{gu.thankYou}</div>
        </div>
        <div className="inv-sign">
          <div className="inv-sign-line" />
          For {s.trustName}<br />
          <Bi k="authSign" />
        </div>
      </div>
      <div className="inv-note">This is a computer generated document and does not need a physical signature.</div>
    </div>
  );
});

export default InvoiceDoc;
