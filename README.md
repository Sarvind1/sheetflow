# SheetFlow

Excel workflow automation platform for macOS. Build, manage, and execute automated Excel operations through a visual workflow builder.

## Features

- **Visual Workflow Builder** – Drag-and-drop interface to design Excel automation workflows
- **Excel Analysis** – Inspect workbook structure (sheets, tables, named ranges)
- **Export Operations** – Export Excel data to PDF, images, and other formats
- **Workflow Execution** – Run workflows with real-time progress tracking
- **File Browser** – Navigate and select files directly from the UI
- **macOS Optimized** – Uses openpyxl for cross-platform compatibility

## Tech Stack

**Backend:**
- FastAPI (REST API)
- openpyxl (Excel operations)
- pandas (data handling)
- uvicorn (ASGI server)

**Frontend:**
- React 18 with TypeScript
- Vite (bundler)
- Tailwind CSS (styling)
- React Flow (workflow visualization)

## Setup

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python run.py
```

Backend runs on `http://localhost:8000`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`

## Usage

1. Start both backend and frontend (see above)
2. Open `http://localhost:5173` in your browser
3. Use the Toolbar to create new workflows
4. Drag nodes from the Node Palette to build your workflow
5. Click "Execute Workflow" to run and see results

## Project Structure

```
Excel_Flow/
├── backend/
│   ├── app/
│   │   ├── models/      # Pydantic models
│   │   ├── routers/     # API endpoints
│   │   ├── services/    # Business logic
│   │   └── main.py      # FastAPI app
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── services/    # API client
│   │   ├── store/       # State management
│   │   └── types/       # TypeScript types
│   └── package.json
└── README.md
```

## API Documentation

Once the backend is running, visit `http://localhost:8000/docs` for interactive API documentation.

## Notes

- Windows support requires xlwings (currently macOS optimized with openpyxl)
- CORS is enabled for local development
- Workflows are persisted as JSON files