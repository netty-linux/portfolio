# Foto de Produto Pronta em Lote — como gerar o .exe

O app é `foto_produto_pronta_lote.py` (janela simples em PT-BR, modelo
u2net fixo). O cliente final **não instala Python**: ele recebe só o
`FotoProdutoProntaLote.exe`.

PyInstaller gera executável do sistema onde roda: nesta VM Linux ele
geraria binário Linux, não .exe de Windows. Caminhos reais:

1. **GitHub Actions (usado neste produto):** o conteúdo desta pasta
   `app/` vai para a raiz do repositório e o workflow
   `.github/workflows/build-windows.yml` dispara **em push na main**
   (e também manualmente). Ele roda em `windows-latest` com Python
   3.12, gera o .exe com PyInstaller, testa o .exe com
   `--smoke-imports` e `--presets`, guarda como artefato e publica
   numa Release `build-<numero>` com o arquivo `.sha256.txt` junto.
2. **Num PC Windows com Python 3.12:** rodar `build-windows.bat`
   nesta pasta. O .exe sai em `dist\FotoProdutoProntaLote.exe`.

Detalhe que quebra o build se faltar: `--copy-metadata pymatting` e
`--copy-metadata rembg` (sem isso o executável abre e morre com
`PackageNotFoundError`, verificado no Funil 47 em 2026-12-12).

## Presets (tamanho final de cada foto)

| Preset | Pasta de saída | Tamanho |
|---|---|---|
| Shopee quadrado | `shopee/` | 1024x1024 |
| TikTok Shop | `tiktok-shop/` | 1200x1200 |
| Mercado Livre | `mercado-livre/` | 1200x1200 |
| Instagram quadrado | `instagram-quadrado/` | 1080x1080 |
| Instagram vertical 4:5 | `instagram-vertical/` | 1080x1350 |
| Quadrado 1:1 alta resolução | `quadrado-1x1/` | 1600x1600 |

Produto centralizado com margem de 8% de cada lado, sem deformar
(proporção original mantida). Fundo branco gera `.jpg`; fundo
transparente gera `.png`.

## Primeira execução no PC do cliente

Na primeira vez, o programa baixa o modelo u2net (cerca de 168 MB)
com internet e guarda na pasta do usuário. Depois disso funciona
offline. Isso precisa estar claro no anúncio e no guia.

## Teste interno sem janela

```text
python foto_produto_pronta_lote.py --presets
python foto_produto_pronta_lote.py --batch SAIDA --fundo branco --presets shopee,tiktok-shop foto.jpg pasta\
```
