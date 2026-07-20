const vendorRows = document.getElementById('vendorRows');
const buyerRows = document.getElementById('buyerRows');

function createRow() {
  const row = document.createElement('tr');
  row.innerHTML = `
    <td><input type="url" placeholder="Location Link" /></td>
    <td><input type="text" placeholder="Item Name" /></td>
    <td><input type="number" placeholder="Quantity" inputmode="numeric" /></td>
    <td><input type="number" placeholder="Rate" step="0.01" inputmode="decimal" /></td>
    <td><input type="tel" placeholder="Phone Number" /></td>
    <td><input type="text" placeholder="Remarks" /></td>
  `;
  return row;
}

function addRow(target) {
  target.appendChild(createRow());
}

document.getElementById('addVendorRow').addEventListener('click', () => addRow(vendorRows));
document.getElementById('addBuyerRow').addEventListener('click', () => addRow(buyerRows));

function collectRows(tableBody) {
  return Array.from(tableBody.querySelectorAll('tr')).map((row) => {
    const inputs = row.querySelectorAll('input');
    return {
      location: inputs[0].value.trim(),
      itemName: inputs[1].value.trim(),
      quantity: inputs[2].value.trim(),
      rate: inputs[3].value.trim(),
      phone: inputs[4].value.trim(),
      remarks: inputs[5].value.trim(),
    };
  });
}

function drawTableSection(doc, title, x, y, rows) {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(title, x, y);

  y += 8;
  doc.setDrawColor(180);
  doc.line(x, y, x + 140, y);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);

  const headers = ['Location', 'Item', 'Qty', 'Rate', 'Phone', 'Remarks'];
  
  // Calculate dynamic text width
  let calcWidths = headers.map(h => doc.getTextWidth(h));
  rows.forEach((row, index) => {
    if (index > 8) return;
    const values = [row.location, row.itemName, row.quantity, row.rate, row.phone, row.remarks];
    values.forEach((v, i) => {
      let w = doc.getTextWidth(v || '-');
      if (w > calcWidths[i]) calcWidths[i] = w;
    });
  });
  
  let totalW = calcWidths.reduce((a, b) => a + b, 0);
  let gap = 2;
  
  if (totalW < 140) {
    gap = (140 - totalW) / headers.length;
  } else {
    let maxTextW = 140 - (headers.length * 2);
    let scale = maxTextW / totalW;
    calcWidths = calcWidths.map(w => w * scale);
    gap = 2;
  }
  
  const widths = calcWidths;
  let cursorX = x;

  headers.forEach((header, idx) => {
    doc.text(header, cursorX, y + 7);
    cursorX += widths[idx] + gap;
  });

  y += 10;
  rows.forEach((row, index) => {
    if (index > 8) return;
    const values = [
      row.location || '-',
      row.itemName || '-',
      row.quantity || '-',
      row.rate || '-',
      row.phone || '-',
      row.remarks || '-',
    ];

    let cursorX = x;
    values.forEach((value, idx) => {
      let text = value || '-';
      
      if (doc.getTextWidth(text) > widths[idx]) {
        while (doc.getTextWidth(text + '…') > widths[idx] && text.length > 0) {
          text = text.slice(0, -1);
        }
        text = text + '…';
      }

      if (idx === 0 && text !== '-' && text !== '…' && value.length > 0) {
        let url = value;
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
          url = 'https://' + url;
        }
        doc.setTextColor(0, 0, 255);
        doc.textWithLink(text, cursorX, y + 5, { url: url });
        doc.setTextColor(0, 0, 0);
      } else {
        doc.text(text, cursorX, y + 5);
      }
      cursorX += widths[idx] + gap;
    });

    y += 8;
  });
}

document.getElementById('generatePdf').addEventListener('click', () => {
  if (typeof window.jspdf === 'undefined') {
    alert('PDF library could not load. Please refresh the page and try again.');
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('Vendor & Buyer Record', 10, 14);

  const vendorData = collectRows(vendorRows);
  const buyerData = collectRows(buyerRows);

  drawTableSection(doc, 'Vendor', 5, 28, vendorData);
  drawTableSection(doc, 'Buyer', 152, 28, buyerData);

  doc.save('vendor-buyer-record.pdf');
});

addRow(vendorRows);
addRow(buyerRows);
