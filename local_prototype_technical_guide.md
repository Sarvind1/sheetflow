# Local Prototype Technical Guide
## Excel MIS Automation Platform - Developer Reference

---

# Quick Start

## Prerequisites
- Windows 10/11
- Microsoft Excel 2019/2021/365
- Python 3.11+ (https://python.org)
- Node.js 18+ (https://nodejs.org)

## 5-Minute Setup

```powershell
# 1. Create project
mkdir C:\Projects\sheetflow
cd C:\Projects\sheetflow

# 2. Clone/setup backend
mkdir backend
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1

# 3. Install Python dependencies
pip install fastapi uvicorn xlwings pandas pillow pywin32 pydantic pydantic-settings openpyxl python-multipart aiofiles

# 4. Setup frontend
cd ..
npm create vite@latest frontend -- --template react-ts
cd frontend
npm install
npm install reactflow zustand axios lucide-react clsx tailwind-merge
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

---

# Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    LOCAL APPLICATION                         │
├──────────────────────────┬──────────────────────────────────┤
│   React + Vite (5173)    │      FastAPI (8000)              │
│   • Workflow builder     │      • Excel automation          │
│   • Node configuration   │      • File operations           │
│   • File browser         │      • Workflow execution        │
└──────────────────────────┴───────────────┬──────────────────┘
                                           │ xlwings/COM
                                           ▼
                              ┌─────────────────────────┐
                              │    Microsoft Excel      │
                              └─────────────────────────┘
```

---

# Backend Reference

## Directory Structure

```
backend/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI app
│   ├── config.py            # Settings
│   ├── models/
│   │   ├── workflow.py      # Workflow, Node, Edge models
│   │   └── run.py           # WorkflowRun, NodeResult
│   ├── routers/
│   │   ├── workflows.py     # CRUD endpoints
│   │   ├── excel.py         # Excel operations
│   │   └── runs.py          # Execution endpoints
│   └── services/
│       └── excel_service.py # xlwings wrapper
├── data/
│   ├── workflows/           # JSON workflow files
│   └── runs/                # JSON run history
├── requirements.txt
└── run.py
```

## Key Files

### `app/config.py`
```python
from pathlib import Path
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    data_dir: Path = Path(__file__).parent.parent / "data"
    workflows_dir: Path = data_dir / "workflows"
    runs_dir: Path = data_dir / "runs"
    excel_visible: bool = False  # True for debugging
    host: str = "127.0.0.1"
    port: int = 8000

settings = Settings()
settings.workflows_dir.mkdir(parents=True, exist_ok=True)
settings.runs_dir.mkdir(parents=True, exist_ok=True)
```

### `app/main.py`
```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import workflows, excel, runs

app = FastAPI(title="SheetFlow")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
app.include_router(workflows.router)
app.include_router(excel.router)
app.include_router(runs.router)
```

### `app/services/excel_service.py` - Core Methods

```python
class ExcelService:
    """xlwings wrapper for Excel automation."""
    
    def __enter__(self):
        """Context manager - opens Excel app."""
        pythoncom.CoInitialize()
        self.app = xw.App(visible=False)
        return self
    
    def __exit__(self, *args):
        """Cleanup - closes Excel."""
        self.close()
        pythoncom.CoUninitialize()
    
    # Workbook Operations
    def open_workbook(self, path: str) -> None
    def save_workbook(self, path: str = None) -> str
    def analyze_workbook(self, path: str) -> WorkbookInfo
    
    # Data Operations
    def load_data_to_table(self, table_name: str, data: pd.DataFrame) -> int
    def load_data_to_range(self, sheet: str, cell: str, data: pd.DataFrame) -> int
    def read_range(self, range_address: str) -> pd.DataFrame
    
    # Calculation
    def calculate(self, mode: str = "full") -> float  # Returns duration
    def refresh_all_pivots(self) -> int  # Returns count
    
    # Export
    def export_range_as_image(self, range: str, output_path: str) -> str
    def export_as_pdf(self, output_path: str, sheets: list = None) -> str
    def export_sheet_as_csv(self, sheet: str, output_path: str) -> str
```

## API Endpoints

### Workflows
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/workflows` | List all workflows |
| POST | `/api/workflows` | Create workflow |
| GET | `/api/workflows/{id}` | Get workflow |
| PUT | `/api/workflows/{id}` | Update workflow |
| DELETE | `/api/workflows/{id}` | Delete workflow |

### Excel
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/excel/analyze` | Analyze workbook structure |
| GET | `/api/excel/browse` | Browse filesystem |
| GET | `/api/excel/drives` | List available drives |
| POST | `/api/excel/export/image` | Export range as image |
| POST | `/api/excel/export/pdf` | Export as PDF |

### Runs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/runs` | List run history |
| POST | `/api/runs/execute/{workflow_id}` | Execute workflow |
| GET | `/api/runs/{id}/status` | Get run status |

---

# Frontend Reference

## Directory Structure

```
frontend/src/
├── components/
│   ├── WorkflowBuilder/     # Main canvas
│   ├── NodePalette/         # Drag source
│   ├── ConfigPanel/         # Node settings
│   ├── ExcelBrowser/        # File picker
│   └── Toolbar/             # Actions
├── nodes/
│   ├── CustomNode.tsx       # Node renderer
│   └── nodeTypes.ts         # Node definitions
├── services/
│   └── api.ts               # API client
├── stores/
│   └── workflowStore.ts     # Zustand state
├── types/
│   └── index.ts             # TypeScript types
├── App.tsx
└── main.tsx
```

## Node Types

```typescript
// Available node types
const nodeTypes = {
  // Data Sources
  csv_read: { label: 'Read CSV', fields: ['file_path'] },
  
  // Excel Operations
  excel_open: { label: 'Open Workbook', fields: ['workbook_path'] },
  excel_load: { label: 'Load Data', fields: ['table_name', 'sheet_name', 'start_cell'] },
  excel_calculate: { label: 'Calculate', fields: ['mode'] },
  excel_refresh_pivots: { label: 'Refresh Pivots', fields: [] },
  excel_export_image: { label: 'Export Image', fields: ['range_address', 'output_path'] },
  excel_export_pdf: { label: 'Export PDF', fields: ['output_path', 'sheets'] },
  excel_save: { label: 'Save', fields: ['output_path'] },
};
```

## Key Components

### WorkflowBuilder.tsx
```tsx
import ReactFlow, { Background, Controls, MiniMap } from 'reactflow';
import { useWorkflowStore } from '../stores/workflowStore';
import CustomNode from '../nodes/CustomNode';
import NodePalette from './NodePalette';
import ConfigPanel from './ConfigPanel';

export default function WorkflowBuilder() {
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect, selectedNodeId } = useWorkflowStore();
  
  return (
    <div className="flex h-screen">
      <NodePalette />
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={{ /* map all types to CustomNode */ }}
      >
        <Background />
        <Controls />
        <MiniMap />
      </ReactFlow>
      {selectedNodeId && <ConfigPanel nodeId={selectedNodeId} />}
    </div>
  );
}
```

### Zustand Store
```typescript
const useWorkflowStore = create((set, get) => ({
  workflow: null,
  nodes: [],
  edges: [],
  selectedNodeId: null,
  isModified: false,
  
  setWorkflow: (w) => set({ workflow: w, nodes: w.nodes, edges: w.edges }),
  addNode: (n) => set({ nodes: [...get().nodes, n], isModified: true }),
  updateNodeData: (id, data) => set({
    nodes: get().nodes.map(n => n.id === id ? {...n, data: {...n.data, ...data}} : n)
  }),
  deleteNode: (id) => set({
    nodes: get().nodes.filter(n => n.id !== id),
    edges: get().edges.filter(e => e.source !== id && e.target !== id)
  }),
}));
```

---

# Running the Application

## Start Backend
```powershell
cd C:\Projects\sheetflow\backend
.\venv\Scripts\Activate.ps1
python run.py
# → http://localhost:8000/docs
```

## Start Frontend
```powershell
cd C:\Projects\sheetflow\frontend
npm run dev
# → http://localhost:5173
```

## Combined Start Script

Create `scripts/start.ps1`:
```powershell
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd C:\Projects\sheetflow\backend; .\venv\Scripts\Activate.ps1; python run.py"
Start-Sleep 2
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd C:\Projects\sheetflow\frontend; npm run dev"
Write-Host "Backend: http://localhost:8000/docs"
Write-Host "Frontend: http://localhost:5173"
```

---

# Testing Workflows

## Test 1: Simple Export

1. Create workflow "Test Export"
2. Add nodes:
   - Open Workbook → Browse to .xlsx
   - Calculate → Connect
   - Export Image → Set range `Sheet1!A1:H20`, output path `C:\temp\export.png`
3. Click Run

## Test 2: Data Pipeline

1. Workflow: Read CSV → Load to Excel Table → Calculate → Export PDF
2. Configure each node
3. Run and verify output

---

# Troubleshooting

## Excel COM Errors

**Problem**: `pywintypes.com_error`
```powershell
# Kill zombie Excel processes
taskkill /f /im excel.exe
```

**Problem**: Excel doesn't respond
```python
# In config.py, set for debugging:
excel_visible: bool = True
```

## CORS Errors

**Problem**: Frontend can't reach backend
```python
# In main.py, ensure:
app.add_middleware(CORSMiddleware, allow_origins=["*"], ...)
```

## Module Not Found

```powershell
# Reinstall dependencies
cd backend
pip install -r requirements.txt

cd ../frontend
rm -rf node_modules
npm install
```

---

# Next Steps

1. **Add more node types**: SQL queries, API requests, email
2. **Add scheduling**: APScheduler for local cron
3. **Run history UI**: View past runs
4. **Electron packaging**: Distribute as desktop app
5. **Error handling**: Better user feedback

---

# Quick Reference

## xlwings Cheat Sheet

```python
import xlwings as xw

# Open workbook
app = xw.App(visible=False)
wb = app.books.open('file.xlsx')

# Get sheet
sheet = wb.sheets['Sheet1']

# Read/write cells
sheet.range('A1').value = 'Hello'
data = sheet.range('A1:D10').value  # Returns list of lists

# Work with tables
table = sheet.tables['MyTable']
table.data_body_range.clear_contents()
table.range.row  # First row

# Export
sheet.range('A1:H20').api.CopyPicture(Format=2)  # Copy as bitmap
wb.api.ExportAsFixedFormat(Type=0, Filename='output.pdf')

# Cleanup
wb.close()
app.quit()
```

## React Flow Cheat Sheet

```tsx
import ReactFlow, { useNodesState, useEdgesState, addEdge } from 'reactflow';

// State
const [nodes, setNodes, onNodesChange] = useNodesState([]);
const [edges, setEdges, onEdgesChange] = useEdgesState([]);

// Add node
setNodes(nds => [...nds, { id: 'new', type: 'custom', position: {x:0,y:0}, data: {} }]);

// Add edge
const onConnect = (params) => setEdges(eds => addEdge(params, eds));

// Custom node
const CustomNode = ({ data, selected }) => (
  <div className={selected ? 'selected' : ''}>
    <Handle type="target" position={Position.Left} />
    {data.label}
    <Handle type="source" position={Position.Right} />
  </div>
);
```

---

*Document Version: 1.0*
*For local prototype development*
