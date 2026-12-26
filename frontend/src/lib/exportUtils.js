/**
 * Exports data to a CSV file and triggers a browser download.
 * @param {Array} data - Array of objects to export.
 * @param {string} fileName - Name of the file (without extension).
 * @param {Object} headersMap - Optional mapping of keys to header labels (e.g., { id: "Transaction ID" }).
 */
const escapeCSVCell = (value) => {
    if (value === null || value === undefined) return '""';
    const raw = typeof value === 'object' ? JSON.stringify(value) : String(value);
    return `"${raw.replace(/"/g, '""')}"`;
};

export const exportToCSV = (data, fileName, headersMap = null) => {
    if (!Array.isArray(data) || !data.length) return false;

    // 1. Prepare Headers
    const keys = Object.keys(data[0]);
    const headers = headersMap
        ? keys.map(key => headersMap[key] || key)
        : keys;

    // 2. Convert Data to Rows
    const csvContent = [
        headers.map(escapeCSVCell).join(','), // Header row
        ...data.map(item =>
            keys.map(key => escapeCSVCell(item[key])).join(',')
        )
    ].join('\n');

    // 3. Trigger Download (Add BOM for Excel UTF-8 support)
    const BOM = "\uFEFF";
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `${fileName}_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        return true;
    }
    return false;
};
