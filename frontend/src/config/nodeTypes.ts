import type { NodeTypes } from '../types';

export const nodeTypeConfigs: NodeTypes = {
  // Data Source Nodes
  csv_read: {
    label: 'Read CSV',
    category: 'data',
    color: '#10b981',
    icon: 'FileText',
    fields: [
      {
        name: 'file_path',
        type: 'file',
        label: 'CSV File',
        placeholder: '/path/to/file.csv',
        required: true,
      },
    ],
  },

  // Excel Nodes
  excel_open: {
    label: 'Open Workbook',
    category: 'excel',
    color: '#3b82f6',
    icon: 'FileSpreadsheet',
    fields: [
      {
        name: 'workbook_path',
        type: 'file',
        label: 'Excel File',
        placeholder: '/path/to/workbook.xlsx',
        required: true,
      },
    ],
  },

  excel_load: {
    label: 'Load Data',
    category: 'excel',
    color: '#3b82f6',
    icon: 'Upload',
    fields: [
      {
        name: 'table_name',
        type: 'text',
        label: 'Table Name',
        placeholder: 'MyTable',
      },
      {
        name: 'sheet_name',
        type: 'text',
        label: 'Sheet Name',
        placeholder: 'Sheet1',
      },
      {
        name: 'start_cell',
        type: 'text',
        label: 'Start Cell',
        placeholder: 'A1',
      },
    ],
  },

  excel_calculate: {
    label: 'Calculate',
    category: 'excel',
    color: '#3b82f6',
    icon: 'Calculator',
    fields: [
      {
        name: 'mode',
        type: 'select',
        label: 'Mode',
        options: ['full', 'sheet', 'range'],
        required: true,
      },
    ],
  },

  excel_refresh_pivots: {
    label: 'Refresh Pivots',
    category: 'excel',
    color: '#3b82f6',
    icon: 'RefreshCw',
    fields: [],
  },

  excel_read_range: {
    label: 'Read Range',
    category: 'excel',
    color: '#3b82f6',
    icon: 'Download',
    fields: [
      {
        name: 'range_address',
        type: 'text',
        label: 'Range',
        placeholder: 'Sheet1!A1:D10',
        required: true,
      },
    ],
  },

  excel_save: {
    label: 'Save Workbook',
    category: 'excel',
    color: '#3b82f6',
    icon: 'Save',
    fields: [
      {
        name: 'output_path',
        type: 'file',
        label: 'Save Path (optional)',
        placeholder: '/path/to/output.xlsx',
      },
    ],
  },

  // Export Nodes
  excel_export_image: {
    label: 'Export Image',
    category: 'output',
    color: '#f59e0b',
    icon: 'Image',
    fields: [
      {
        name: 'range_address',
        type: 'text',
        label: 'Range',
        placeholder: 'Sheet1!A1:H20',
        required: true,
      },
      {
        name: 'output_path',
        type: 'file',
        label: 'Output Path',
        placeholder: '/path/to/export.png',
        required: true,
      },
    ],
  },

  excel_export_pdf: {
    label: 'Export PDF',
    category: 'output',
    color: '#f59e0b',
    icon: 'FileText',
    fields: [
      {
        name: 'output_path',
        type: 'file',
        label: 'Output Path',
        placeholder: '/path/to/export.pdf',
        required: true,
      },
      {
        name: 'sheets',
        type: 'text',
        label: 'Sheets (comma-separated)',
        placeholder: 'Sheet1,Sheet2',
      },
    ],
  },

  excel_export_csv: {
    label: 'Export CSV',
    category: 'output',
    color: '#f59e0b',
    icon: 'FileDown',
    fields: [
      {
        name: 'sheet_name',
        type: 'text',
        label: 'Sheet Name',
        placeholder: 'Sheet1',
        required: true,
      },
      {
        name: 'output_path',
        type: 'file',
        label: 'Output Path',
        placeholder: '/path/to/export.csv',
        required: true,
      },
    ],
  },
};

export const nodeCategories = [
  { id: 'data', label: 'Data Sources', color: '#10b981' },
  { id: 'excel', label: 'Excel Operations', color: '#3b82f6' },
  { id: 'output', label: 'Export', color: '#f59e0b' },
];
