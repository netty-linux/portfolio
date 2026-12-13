@echo off
rem Gera FotoProdutoProntaLote.exe no Windows (rode neste PC ou no GitHub Actions)
python -m pip install --upgrade pip
python -m pip install -r requirements.txt pyinstaller
python -m PyInstaller --onefile --windowed --name FotoProdutoProntaLote --copy-metadata pymatting --copy-metadata rembg foto_produto_pronta_lote.py
echo.
echo Pronto: dist\FotoProdutoProntaLote.exe
pause
