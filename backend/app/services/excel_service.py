"""
Excel service for workbook operations.
This is the macOS version using openpyxl instead of xlwings.
For full Excel automation with COM, use Windows with xlwings.
"""

import pandas as pd
from openpyxl import load_workbook, Workbook
from openpyxl.utils.dataframe import dataframe_to_rows
from pathlib import Path
from typing import Optional, List, Dict, Any
import time


class WorkbookInfo:
    """Information about an Excel workbook."""
    def __init__(self, sheet_names: List[str], tables: List[str], named_ranges: List[str]):
        self.sheet_names = sheet_names
        self.tables = tables
        self.named_ranges = named_ranges


class ExcelService:
    """
    Excel service using openpyxl for macOS compatibility.
    Note: This has limited functionality compared to xlwings on Windows.
    """

    def __init__(self):
        self.workbook = None
        self.workbook_path = None

    def __enter__(self):
        """Context manager - initialization."""
        return self

    def __exit__(self, *args):
        """Cleanup - closes workbook."""
        self.close()

    def open_workbook(self, path: str) -> None:
        """Open an Excel workbook."""
        self.workbook_path = path
        self.workbook = load_workbook(path, data_only=False)

    def save_workbook(self, path: str = None) -> str:
        """Save the workbook. Returns the saved path."""
        if not self.workbook:
            raise ValueError("No workbook is open")

        save_path = path or self.workbook_path
        if not save_path:
            raise ValueError("No path specified for saving")

        self.workbook.save(save_path)
        return save_path

    def close(self):
        """Close the workbook."""
        if self.workbook:
            self.workbook.close()
            self.workbook = None
            self.workbook_path = None

    def analyze_workbook(self, path: str) -> WorkbookInfo:
        """Analyze workbook structure."""
        wb = load_workbook(path, read_only=True)

        sheet_names = wb.sheetnames
        tables = []
        named_ranges = list(wb.defined_names.definedName) if hasattr(wb, 'defined_names') else []

        # Get tables from all sheets
        for sheet in wb:
            if hasattr(sheet, 'tables'):
                tables.extend([table.name for table in sheet.tables.values()])

        wb.close()
        return WorkbookInfo(sheet_names, tables, [str(nr) for nr in named_ranges])

    def load_data_to_table(self, table_name: str, data: pd.DataFrame) -> int:
        """Load DataFrame to an Excel table. Returns row count."""
        if not self.workbook:
            raise ValueError("No workbook is open")

        # Find the table in all sheets
        for sheet in self.workbook:
            if hasattr(sheet, 'tables') and table_name in sheet.tables:
                table = sheet.tables[table_name]
                # Clear existing data
                for row in sheet[table.ref]:
                    for cell in row:
                        if cell.row > table.ref.min_row:  # Keep header
                            cell.value = None

                # Write new data
                start_row = table.ref.min_row + 1
                for r_idx, row in enumerate(dataframe_to_rows(data, index=False, header=False)):
                    for c_idx, value in enumerate(row):
                        sheet.cell(row=start_row + r_idx, column=table.ref.min_col + c_idx, value=value)

                return len(data)

        raise ValueError(f"Table '{table_name}' not found")

    def load_data_to_range(self, sheet: str, cell: str, data: pd.DataFrame) -> int:
        """Load DataFrame to a specific cell range. Returns row count."""
        if not self.workbook:
            raise ValueError("No workbook is open")

        if sheet not in self.workbook.sheetnames:
            raise ValueError(f"Sheet '{sheet}' not found")

        ws = self.workbook[sheet]

        # Write data starting from the specified cell
        for r_idx, row in enumerate(dataframe_to_rows(data, index=False, header=True)):
            for c_idx, value in enumerate(row):
                ws.cell(row=r_idx + 1, column=c_idx + 1, value=value)

        return len(data)

    def read_range(self, range_address: str) -> pd.DataFrame:
        """Read a range and return as DataFrame."""
        if not self.workbook:
            raise ValueError("No workbook is open")

        # Parse range address (e.g., "Sheet1!A1:D10")
        if '!' in range_address:
            sheet_name, cell_range = range_address.split('!')
        else:
            sheet_name = self.workbook.active.title
            cell_range = range_address

        if sheet_name not in self.workbook.sheetnames:
            raise ValueError(f"Sheet '{sheet_name}' not found")

        ws = self.workbook[sheet_name]
        data = []
        for row in ws[cell_range]:
            data.append([cell.value for cell in row])

        return pd.DataFrame(data[1:], columns=data[0]) if data else pd.DataFrame()

    def calculate(self, mode: str = "full") -> float:
        """
        Trigger calculation (openpyxl limitation: formulas are not calculated).
        Returns simulated duration.
        """
        # openpyxl cannot trigger Excel calculation like xlwings
        # This is a placeholder that returns a simulated duration
        time.sleep(0.1)
        return 0.1

    def refresh_all_pivots(self) -> int:
        """
        Refresh all pivot tables (openpyxl limitation: cannot refresh pivots).
        Returns count of pivot tables found.
        """
        # openpyxl has limited pivot table support
        # This is a placeholder
        return 0

    def export_range_as_image(self, range: str, output_path: str) -> str:
        """
        Export range as image (openpyxl limitation: cannot export images).
        This functionality requires xlwings on Windows.
        """
        raise NotImplementedError("Image export requires xlwings on Windows with Excel installed")

    def export_as_pdf(self, output_path: str, sheets: list = None) -> str:
        """
        Export workbook as PDF (openpyxl limitation: cannot export PDF).
        This functionality requires xlwings on Windows.
        """
        raise NotImplementedError("PDF export requires xlwings on Windows with Excel installed")

    def export_sheet_as_csv(self, sheet: str, output_path: str) -> str:
        """Export a sheet as CSV."""
        if not self.workbook:
            raise ValueError("No workbook is open")

        if sheet not in self.workbook.sheetnames:
            raise ValueError(f"Sheet '{sheet}' not found")

        ws = self.workbook[sheet]

        # Convert to DataFrame and save as CSV
        data = []
        for row in ws.iter_rows(values_only=True):
            data.append(row)

        df = pd.DataFrame(data[1:], columns=data[0]) if data else pd.DataFrame()
        df.to_csv(output_path, index=False)

        return output_path
