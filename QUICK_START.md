# SheetFlow - Quick Start Guide

## 🚀 Start the Application

### 1. Start Backend (Terminal 1)
```bash
cd /Users/teq-admin/Downloads/Excel_Flow
./start-backend.sh
```

### 2. Start Frontend (Terminal 2)
```bash
cd /Users/teq-admin/Downloads/Excel_Flow
./start-frontend.sh
```

### 3. Open Browser
Navigate to: **http://localhost:5173**

---

## 📝 Create Your First Workflow

### Step 1: Create a New Workflow
1. Click the **"New"** button in the toolbar
2. Enter a workflow name (e.g., "My First Workflow")
3. Add optional description
4. Click **"Create"**

### Step 2: Add Nodes
You can add nodes in two ways:
- **Drag & Drop**: Drag from the left palette onto the canvas
- **Click**: Click a node type to add it at the center

Try adding these nodes:
1. **Read CSV** (from Data Sources)
2. **Open Workbook** (from Excel Operations)
3. **Load Data** (from Excel Operations)
4. **Save Workbook** (from Excel Operations)

### Step 3: Connect Nodes
- Click and drag from the **right handle** of one node
- To the **left handle** of another node
- This creates a data flow connection

Example flow:
```
Read CSV → Open Workbook → Load Data → Save Workbook
```

### Step 4: Configure Nodes
1. **Click a node** to select it
2. The **right panel** shows configuration options
3. Fill in required fields (marked with *)
4. Use **"Browse..."** button to select files

Example configurations:
- **Read CSV**: Browse to a .csv file
- **Open Workbook**: Browse to an .xlsx file
- **Load Data**: Enter table name (e.g., "Table1")
- **Save Workbook**: Enter output path or leave empty

### Step 5: Save Your Workflow
1. Click **"Save"** in the toolbar
2. Wait for "Workflow saved successfully!" message

### Step 6: Run Your Workflow
1. Click **"Run"** button
2. Watch the status notification
3. Check the results!

---

## 🎯 Example Workflows

### Example 1: CSV to Excel Table
1. Add **Read CSV** node
   - Configure: Browse to your CSV file
2. Add **Open Workbook** node
   - Configure: Browse to your Excel file
3. Add **Load Data** node
   - Configure: Table name = "Table1"
4. Add **Save Workbook** node
5. Connect: CSV → Open → Load → Save
6. Save and Run!

### Example 2: Excel Export
1. Add **Open Workbook** node
2. Add **Read Range** node
   - Configure: Range = "Sheet1!A1:D10"
3. Add **Export CSV** node
   - Configure: Sheet = "Sheet1", Output = "/path/to/output.csv"
4. Connect the nodes
5. Save and Run!

---

## 🔧 Node Categories

### 📊 Data Sources (Green)
- **Read CSV**: Load data from CSV files

### 📈 Excel Operations (Blue)
- **Open Workbook**: Opens an Excel file
- **Load Data**: Writes data to tables/ranges
- **Calculate**: Triggers calculation
- **Refresh Pivots**: Refreshes pivot tables
- **Read Range**: Reads specific cell ranges
- **Save Workbook**: Saves the file

### 📤 Export (Orange)
- **Export CSV**: Save sheet as CSV
- **Export Image**: ⚠️ Windows only
- **Export PDF**: ⚠️ Windows only

---

## ⚡ Keyboard Shortcuts

- **Delete Node**: Click node → Click trash icon
- **Pan Canvas**: Click and drag on empty space
- **Zoom**: Mouse wheel or controls at bottom-left

---

## 🐛 Troubleshooting

### Cannot connect to backend
- Check that backend is running on http://localhost:8000
- Visit http://localhost:8000/docs to verify

### Node configuration not saving
- Make sure to fill required fields (marked with *)
- Click outside the input field to trigger save

### Workflow won't execute
- Ensure workflow is saved first (click "Save")
- Check that all nodes are properly configured
- Verify file paths exist and are accessible

---

## 📚 Next Steps

- Load example workflows from the **"Load"** menu
- Explore different node types in the palette
- Check the full README.md for advanced features
- Visit http://localhost:8000/docs for API documentation

---

**Happy Automating! 🎉**
