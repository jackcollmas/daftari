import { formatDateTime, formatMoney } from '../lib/format.js';

/** Shared sales receipt table used by the admin sales page and the sales girl's history. */
export default function SalesTable({ rows, showSeller = true }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>When</th>
            <th>Item</th>
            <th className="num">Qty</th>
            <th className="num">Unit price</th>
            <th className="num">Total</th>
            {showSeller ? <th>Sold by</th> : null}
          </tr>
        </thead>
        <tbody>
          {rows.map((sale) => (
            <tr key={sale.id}>
              <td>{formatDateTime(sale.ts)}</td>
              <td className="cell-strong">{sale.name}</td>
              <td className="num">{sale.qty}</td>
              <td className="num">{formatMoney(sale.unitPrice)}</td>
              <td className="num cell-strong">{formatMoney(sale.unitPrice * sale.qty)}</td>
              {showSeller ? <td>{sale.sellerName}</td> : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
