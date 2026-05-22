import { format } from 'fast-csv';

const exportCsv = (transactions, res) => {
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=transactions.csv');

  const csvStream = format({ headers: true });
  csvStream.pipe(res);

  for (const txn of transactions) {
    csvStream.write({
      ID: txn.id,
      Type: txn.type,
      Amount: txn.amount,
      Category: txn.category,
      Note: txn.note || '',
      Date: txn.date,
      Created_At: txn.created_at,
    });
  }

  csvStream.end();
};

export default exportCsv;
