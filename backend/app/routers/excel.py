from fastapi import APIRouter, HTTPException, UploadFile, File
from typing import List, Optional
from pydantic import BaseModel
import os
from pathlib import Path

from app.services.excel_service import ExcelService

router = APIRouter()


class AnalyzeRequest(BaseModel):
    file_path: str


class ExportImageRequest(BaseModel):
    workbook_path: str
    range_address: str
    output_path: str


class ExportPDFRequest(BaseModel):
    workbook_path: str
    output_path: str
    sheets: Optional[List[str]] = None


class FileInfo(BaseModel):
    name: str
    path: str
    is_directory: bool
    size: Optional[int] = None


@router.post("/analyze")
async def analyze_workbook(request: AnalyzeRequest):
    """Analyze an Excel workbook structure."""
    if not os.path.exists(request.file_path):
        raise HTTPException(status_code=404, detail="File not found")

    try:
        with ExcelService() as excel:
            info = excel.analyze_workbook(request.file_path)
            return {
                "sheet_names": info.sheet_names,
                "tables": info.tables,
                "named_ranges": info.named_ranges
            }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/browse")
async def browse_filesystem(path: str = None):
    """Browse the filesystem."""
    if path is None:
        path = str(Path.home())

    if not os.path.exists(path):
        raise HTTPException(status_code=404, detail="Path not found")

    try:
        items = []
        for item in os.listdir(path):
            item_path = os.path.join(path, item)
            is_dir = os.path.isdir(item_path)
            size = None if is_dir else os.path.getsize(item_path)

            items.append(FileInfo(
                name=item,
                path=item_path,
                is_directory=is_dir,
                size=size
            ))

        return {
            "current_path": path,
            "parent_path": str(Path(path).parent),
            "items": sorted(items, key=lambda x: (not x.is_directory, x.name.lower()))
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/drives")
async def list_drives():
    """List available drives (macOS: mounted volumes)."""
    try:
        volumes = []
        # macOS: Check /Volumes
        if os.path.exists("/Volumes"):
            for volume in os.listdir("/Volumes"):
                volume_path = os.path.join("/Volumes", volume)
                if os.path.ismount(volume_path):
                    volumes.append({
                        "name": volume,
                        "path": volume_path
                    })

        # Always include home directory
        home = str(Path.home())
        volumes.insert(0, {
            "name": "Home",
            "path": home
        })

        return {"drives": volumes}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/export/image")
async def export_range_as_image(request: ExportImageRequest):
    """Export a range as an image (Windows only - xlwings required)."""
    raise HTTPException(
        status_code=501,
        detail="Image export is not supported on macOS. This feature requires Windows with Excel and xlwings."
    )


@router.post("/export/pdf")
async def export_as_pdf(request: ExportPDFRequest):
    """Export workbook as PDF (Windows only - xlwings required)."""
    raise HTTPException(
        status_code=501,
        detail="PDF export is not supported on macOS. This feature requires Windows with Excel and xlwings."
    )
