function loadExcelData() {
  const fileInput = document.getElementById("excelFile");
  const file = fileInput.files[0];

  if (!file) {
    alert("Please select an Excel file.");
    return;
  }

  const reader = new FileReader();
  reader.onload = function (e) {
    const data = new Uint8Array(e.target.result);
    const workbook = XLSX.read(data, { type: "array" });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet);

    const table = document.getElementById("dataTable");

    // Clear all rows except header (first row)
    while (table.rows.length > 1) {
      table.deleteRow(1);
    }

    // Insert rows from Excel
    rows.forEach((row) => {
      if (!row.Scene || !row.Duration || !row.Action) {
        console.warn("Skipping incomplete row:", row);
        return;
      }

      const newRow = table.insertRow();
      newRow.innerHTML = `
          <td><input type="number" min="1" max="4" class="scene-input" value="${row.Scene}"></td>
          <td><input type="number" min="1" class="duration-input" value="${row.Duration}"></td>
          <td><input type="text" class="action-input" value="${row.Action}"></td>
          <td><button onclick="addRow(this)">+</button></td>
        `;
    });

    console.log("Excel data loaded:", rows);

    // Automatically call visualizeData
    if (typeof visualizeData === "function") {
      visualizeData();
    } else {
      console.warn("visualizeData() is not defined!");
    }
  };

  reader.readAsArrayBuffer(file);
}
