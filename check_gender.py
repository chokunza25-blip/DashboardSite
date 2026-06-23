import openpyxl

path = r'c:\Users\siril\Desktop\Shogun PC\ค่าเช่าบ้าน\Data 69\อุดรธานี.xlsx'
wb = openpyxl.load_workbook(path, data_only=True)
ws = wb.active

# Find gender column
gender_col = None
for col in range(1, 150):
    header = ws.cell(1, col).value
    if header and 'เพศ' in str(header):
        gender_col = col
        print(f'Found gender column at: {col}')
        print(f'Header: {header}')
        print('Values:')
        values = set()
        for row in range(2, 20):
            val = ws.cell(row, col).value
            if val:
                val_str = str(val).strip()
                values.add(val_str)
                print(f'  Row {row}: {val_str}')
        print(f'Unique values: {values}')
        break

if not gender_col:
    print('Gender column not found')
