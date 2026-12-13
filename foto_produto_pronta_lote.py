#!/usr/bin/env python3
"""Foto de Produto Pronta em Lote - Nullysh.

Programa simples para Windows: você escolhe fotos ou uma pasta, marca
as plataformas, clica em DEIXAR PRONTO e recebe uma pasta organizada
por plataforma, com o fundo removido pela IA, fundo branco limpo
(ou transparente), produto centralizado com margem e o tamanho certo
de cada marketplace, sem deformar a foto.

Usa o rembg (licença MIT) com o modelo u2net fixo (Apache-2.0, cerca
de 168 MB, roda no processador). Nunca usa o modelo padrão do rembg.
Na primeira vez, precisa de internet para baixar o modelo uma vez.
Depois disso, funciona offline no seu PC, sem mensalidade e sem
crédito por foto.
"""
from __future__ import annotations

import io
import os
import subprocess
import sys
import threading
from pathlib import Path

MODEL = "u2net"  # fixo, sempre. Nunca trocar pelo modelo padrão.
IMAGE_EXTS = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}
MARGIN = 0.08  # margem de 8% de cada lado: produto ocupa até 84% do quadro

# Presets de marketplace (largura x altura em pixels).
# Tamanhos recomendados pelas plataformas para foto de produto:
# - Shopee: quadrado 1024x1024 (recomendado da Shopee, mínimo 500x500)
# - TikTok Shop: quadrado 1200x1200 (1:1, acima do mínimo de 800x800)
# - Mercado Livre: quadrado 1200x1200 (recomendado do ML, fundo branco)
# - Instagram quadrado: 1080x1080 (1:1)
# - Instagram vertical: 1080x1350 (4:5, ocupa mais tela no feed)
# - Quadrado 1:1 alta resolução: 1600x1600 (genérico, para qualquer loja)
PRESETS = {
    "shopee": {
        "rotulo": "Shopee quadrado",
        "pasta": "shopee",
        "largura": 1024,
        "altura": 1024,
    },
    "tiktok-shop": {
        "rotulo": "TikTok Shop",
        "pasta": "tiktok-shop",
        "largura": 1200,
        "altura": 1200,
    },
    "mercado-livre": {
        "rotulo": "Mercado Livre",
        "pasta": "mercado-livre",
        "largura": 1200,
        "altura": 1200,
    },
    "instagram-quadrado": {
        "rotulo": "Instagram quadrado",
        "pasta": "instagram-quadrado",
        "largura": 1080,
        "altura": 1080,
    },
    "instagram-vertical": {
        "rotulo": "Instagram vertical 4:5",
        "pasta": "instagram-vertical",
        "largura": 1080,
        "altura": 1350,
    },
    "quadrado-1x1": {
        "rotulo": "Quadrado 1:1 alta resolução",
        "pasta": "quadrado-1x1",
        "largura": 1600,
        "altura": 1600,
    },
}
PRESETS_PADRAO = ["shopee", "tiktok-shop", "mercado-livre", "instagram-quadrado"]


# ---------- núcleo (testável sem janela) ----------
def collect_images(paths):
    """Recebe arquivos e/ou pastas e devolve a lista de imagens."""
    out = []
    for p in paths:
        p = Path(p)
        if p.is_dir():
            out.extend(sorted(f for f in p.iterdir()
                                if f.is_file() and f.suffix.lower() in IMAGE_EXTS))
        elif p.is_file() and p.suffix.lower() in IMAGE_EXTS:
            out.append(p)
    seen, unique = set(), []
    for f in out:
        if str(f) not in seen:
            seen.add(str(f))
            unique.append(f)
    return unique


def make_remover():
    """Cria a função de recorte com o modelo u2net fixo.

    Na primeira vez, o rembg baixa o modelo (cerca de 168 MB) e
    guarda na pasta do usuário. Depois, roda offline.
    """
    from rembg import new_session, remove
    session = new_session(MODEL)

    def remover(data: bytes) -> bytes:
        return remove(data, session=session)

    return remover


def trim_transparent(img):
    """Corta as bordas totalmente transparentes ao redor do produto."""
    bbox = img.getchannel("A").getbbox()
    if bbox:
        return img.crop(bbox)
    return img


def fit_on_canvas(cutout, largura, altura, fundo="branco", margem=MARGIN):
    """Centraliza o recorte no tamanho do preset, sem deformar.

    fundo="branco" devolve imagem RGB sobre branco puro (255,255,255).
    fundo="transparente" devolve RGBA com fundo transparente.
    """
    from PIL import Image

    if fundo not in ("branco", "transparente"):
        raise ValueError(f"fundo inválido: {fundo}")
    produto = trim_transparent(cutout.convert("RGBA"))
    if produto.width == 0 or produto.height == 0:
        raise ValueError("recorte vazio: a IA não encontrou produto na foto")
    caixa_l = max(1, round(largura * (1 - 2 * margem)))
    caixa_a = max(1, round(altura * (1 - 2 * margem)))
    escala = min(caixa_l / produto.width, caixa_a / produto.height)
    novo_l = max(1, round(produto.width * escala))
    novo_a = max(1, round(produto.height * escala))
    produto = produto.resize((novo_l, novo_a), Image.LANCZOS)
    if fundo == "branco":
        canvas = Image.new("RGBA", (largura, altura), (255, 255, 255, 255))
    else:
        canvas = Image.new("RGBA", (largura, altura), (0, 0, 0, 0))
    canvas.alpha_composite(produto, ((largura - novo_l) // 2,
                                     (altura - novo_a) // 2))
    return canvas.convert("RGB") if fundo == "branco" else canvas


def _destino_unico(pasta: Path, nome_base: str, extensao: str) -> Path:
    destino = pasta / f"{nome_base}{extensao}"
    n = 2
    while destino.exists():
        destino = pasta / f"{nome_base}-{n}{extensao}"
        n += 1
    return destino


def process_batch(paths, out_dir, preset_keys=None, fundo="branco",
                  remover=None, progress=None):
    """Processa fotos/pastas em lote.

    Para cada foto: remove o fundo uma vez e gera uma imagem por
    preset marcado, em out_dir/<plataforma>/<foto>-<plataforma>.jpg
    (fundo branco) ou .png (transparente).
    Uma foto ruim é pulada e entra na lista de erros, sem parar o lote.
    Devolve (feitas, erros): listas de Path e de (Path, mensagem).
    """
    from PIL import Image

    preset_keys = list(preset_keys or PRESETS_PADRAO)
    desconhecidos = [k for k in preset_keys if k not in PRESETS]
    if desconhecidos:
        raise ValueError(f"preset desconhecido: {', '.join(desconhecidos)}")
    if fundo not in ("branco", "transparente"):
        raise ValueError(f"fundo inválido: {fundo}")
    images = collect_images(paths)
    out_dir = Path(out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    if remover is None:
        remover = make_remover()
    extensao = ".jpg" if fundo == "branco" else ".png"
    done, errors = [], []
    for i, src in enumerate(images, 1):
        try:
            dados = src.read_bytes()
            # valida a foto antes: arquivo corrompido é pulado aqui
            with Image.open(io.BytesIO(dados)) as prova:
                prova.verify()
            recorte = Image.open(io.BytesIO(remover(dados))).convert("RGBA")
            if recorte.getchannel("A").getbbox() is None:
                raise ValueError("a IA não encontrou produto nesta foto")
            for key in preset_keys:
                preset = PRESETS[key]
                pasta = out_dir / preset["pasta"]
                pasta.mkdir(parents=True, exist_ok=True)
                final = fit_on_canvas(recorte, preset["largura"],
                                      preset["altura"], fundo=fundo)
                destino = _destino_unico(pasta, f"{src.stem}-{key}", extensao)
                if fundo == "branco":
                    final.save(destino, format="JPEG", quality=92)
                else:
                    final.save(destino, format="PNG")
                done.append(destino)
        except Exception as exc:  # uma foto ruim não para o lote
            errors.append((src, str(exc)))
        if progress:
            progress(i, len(images), src)
    return done, errors


# ---------- janela ----------
def run_gui():
    import tkinter as tk
    from tkinter import filedialog, messagebox, ttk

    LARANJA, PRETO, BRANCO = "#FF6A00", "#0B0B0B", "#F5F5F2"
    SUPERFICIE, CINZA = "#1E1D1D", "#C0C2C6"

    root = tk.Tk()
    root.title("Foto de Produto Pronta em Lote · Nullysh")
    root.geometry("680x760")
    root.minsize(600, 680)
    root.configure(bg=PRETO)

    selected = []
    out_dir = tk.StringVar(value=str(Path.home() / "fotos-prontas"))
    fundo = tk.StringVar(value="branco")
    status = tk.StringVar(value="Escolha fotos ou uma pasta para começar.")
    preset_vars = {key: tk.BooleanVar(value=key in PRESETS_PADRAO)
                   for key in PRESETS}

    def label(text, size=12, bold=False, color=BRANCO):
        return tk.Label(root, text=text, bg=PRETO, fg=color,
                        font=("Segoe UI", size, "bold" if bold else "normal"),
                        wraplength=620, justify="left")

    label("FOTO DE PRODUTO PRONTA EM LOTE", 19, True, LARANJA).pack(
        anchor="w", padx=24, pady=(20, 2))
    label("Jogue as fotos, marque as plataformas e receba tudo pronto: "
          "fundo branco limpo, tamanho certo e pasta organizada.").pack(
        anchor="w", padx=24)

    listbox = tk.Listbox(root, height=7, bg=SUPERFICIE, fg=BRANCO,
                         selectbackground=LARANJA, selectforeground=PRETO)
    listbox.pack(fill="x", padx=24, pady=14)

    def refresh():
        listbox.delete(0, tk.END)
        for f in collect_images(selected):
            listbox.insert(tk.END, f.name)
        n = listbox.size()
        status.set(f"{n} foto(s) pronta(s) para processar." if n else
                   "Escolha fotos ou uma pasta para começar.")

    def pick_files():
        files = filedialog.askopenfilenames(
            title="Escolha as fotos de produto",
            filetypes=[("Imagens", "*.jpg *.jpeg *.png *.webp *.bmp")])
        selected.extend(files)
        refresh()

    def pick_folder():
        folder = filedialog.askdirectory(title="Escolha a pasta de fotos")
        if folder:
            selected.append(folder)
            refresh()

    def clear():
        selected.clear()
        refresh()

    row = tk.Frame(root, bg=PRETO)
    row.pack(fill="x", padx=24)
    for text, cmd in [("Escolher fotos", pick_files),
                      ("Escolher pasta", pick_folder),
                      ("Limpar", clear)]:
        tk.Button(row, text=text, command=cmd, bg=SUPERFICIE, fg=BRANCO,
                  activebackground=LARANJA, relief="flat",
                  padx=14, pady=8).pack(side="left", padx=(0, 8))

    label("Plataformas (uma pasta para cada uma):", 12, True).pack(
        anchor="w", padx=24, pady=(18, 4))
    grade = tk.Frame(root, bg=PRETO)
    grade.pack(fill="x", padx=24)
    for idx, (key, preset) in enumerate(PRESETS.items()):
        texto = (f"{preset['rotulo']}  "
                 f"({preset['largura']}x{preset['altura']})")
        tk.Checkbutton(grade, text=texto, variable=preset_vars[key],
                       bg=PRETO, fg=BRANCO, selectcolor=SUPERFICIE,
                       activebackground=PRETO, activeforeground=BRANCO,
                       font=("Segoe UI", 11)).grid(
                           row=idx // 2, column=idx % 2, sticky="w",
                           padx=(0, 16), pady=2)

    label("Fundo:", 12, True).pack(anchor="w", padx=24, pady=(14, 4))
    row_fundo = tk.Frame(root, bg=PRETO)
    row_fundo.pack(fill="x", padx=24)
    for texto, valor in [("Branco limpo (marketplace)", "branco"),
                         ("Transparente (PNG)", "transparente")]:
        tk.Radiobutton(row_fundo, text=texto, value=valor, variable=fundo,
                       bg=PRETO, fg=BRANCO, selectcolor=SUPERFICIE,
                       activebackground=PRETO, activeforeground=BRANCO,
                       font=("Segoe UI", 11)).pack(side="left", padx=(0, 16))

    label("Salvar as fotos prontas em:", 12, True).pack(
        anchor="w", padx=24, pady=(14, 4))
    row2 = tk.Frame(root, bg=PRETO)
    row2.pack(fill="x", padx=24)
    tk.Entry(row2, textvariable=out_dir, bg=SUPERFICIE, fg=BRANCO,
             insertbackground=BRANCO, relief="flat").pack(
                 side="left", fill="x", expand=True, ipady=6)
    tk.Button(row2, text="Trocar", bg=SUPERFICIE, fg=BRANCO, relief="flat",
              padx=12, pady=6,
              command=lambda: out_dir.set(filedialog.askdirectory(
                  title="Pasta das fotos prontas") or out_dir.get())).pack(
                      side="left", padx=(8, 0))

    bar = ttk.Progressbar(root, mode="determinate")
    bar.pack(fill="x", padx=24, pady=(18, 8))
    tk.Label(root, textvariable=status, bg=PRETO, fg=CINZA,
             font=("Segoe UI", 11), wraplength=620,
             justify="left").pack(anchor="w", padx=24)

    def abrir_pasta():
        pasta = Path(out_dir.get())
        pasta.mkdir(parents=True, exist_ok=True)
        if sys.platform.startswith("win"):
            os.startfile(pasta)  # noqa: S606 - abrir a pasta do resultado
        elif sys.platform == "darwin":
            subprocess.Popen(["open", str(pasta)])
        else:
            subprocess.Popen(["xdg-open", str(pasta)])

    def work(preset_keys):
        try:
            status.set("Preparando a IA. Na primeira vez, ela baixa o "
                       "modelo uma vez com internet (cerca de 168 MB).")
            remover = make_remover()

            def progress(i, total, src):
                bar["maximum"] = total
                bar["value"] = i
                status.set(f"Processando {i} de {total}: {src.name}")
                root.update_idletasks()

            done, errors = process_batch(
                selected, out_dir.get(), preset_keys=preset_keys,
                fundo=fundo.get(), remover=remover, progress=progress)
            msg = (f"Pronto: {len(done)} foto(s) gerada(s) em "
                   f"{out_dir.get()}, separadas por plataforma.")
            if errors:
                msg += (f" {len(errors)} foto(s) falharam e foram puladas: "
                        + ", ".join(s.name for s, _ in errors[:5]) + ".")
            status.set(msg)
            messagebox.showinfo("Foto de Produto Pronta em Lote", msg)
        except Exception as exc:
            status.set("Algo deu errado. Na primeira vez, confira a "
                       "internet e tente de novo.")
            messagebox.showerror("Foto de Produto Pronta em Lote", str(exc))
        finally:
            run_btn.configure(state="normal")

    def start():
        if not collect_images(selected):
            messagebox.showwarning("Foto de Produto Pronta em Lote",
                                   "Escolha pelo menos uma foto ou uma pasta.")
            return
        preset_keys = [k for k, v in preset_vars.items() if v.get()]
        if not preset_keys:
            messagebox.showwarning("Foto de Produto Pronta em Lote",
                                   "Marque pelo menos uma plataforma.")
            return
        run_btn.configure(state="disabled")
        threading.Thread(target=work, args=(preset_keys,), daemon=True).start()

    run_btn = tk.Button(root, text="DEIXAR PRONTO", command=start,
                        bg=LARANJA, fg=PRETO, font=("Segoe UI", 15, "bold"),
                        activebackground=BRANCO, relief="flat", pady=14)
    run_btn.pack(fill="x", padx=24, pady=(16, 8))
    tk.Button(root, text="Abrir pasta das fotos prontas", command=abrir_pasta,
              bg=SUPERFICIE, fg=BRANCO, activebackground=LARANJA,
              relief="flat", pady=8).pack(fill="x", padx=24)
    label("Na primeira vez, precisa de internet para baixar a IA. "
          "Depois, funciona offline no seu PC.", 10, False, "#888888").pack(
              anchor="w", padx=24, pady=(10, 0))
    root.mainloop()


def main(argv=None):
    argv = list(sys.argv[1:] if argv is None else argv)
    if argv[:1] == ["--presets"]:
        for key, p in PRESETS.items():
            print(f"{key}: {p['rotulo']} {p['largura']}x{p['altura']} "
                  f"pasta={p['pasta']}")
        return 0
    if argv[:1] == ["--smoke-imports"]:  # teste interno do .exe gerado
        import PIL  # noqa: F401
        import rembg  # noqa: F401
        import tkinter  # noqa: F401
        print("imports ok")
        return 0
    if argv[:1] == ["--batch"]:
        # uso interno/teste: --batch SAIDA [--fundo branco|transparente]
        #                     [--presets shopee,tiktok-shop] foto|pasta...
        args = argv[1:]
        fundo, preset_keys, paths = "branco", None, []
        i = 0
        while i < len(args):
            if args[i] == "--fundo" and i + 1 < len(args):
                fundo = args[i + 1]
                i += 2
            elif args[i] == "--presets" and i + 1 < len(args):
                preset_keys = [k.strip() for k in args[i + 1].split(",")
                               if k.strip()]
                i += 2
            else:
                paths.append(args[i])
                i += 1
        if len(paths) < 2:
            print("uso: --batch SAIDA [--fundo branco|transparente] "
                  "[--presets a,b] foto|pasta...")
            return 2
        done, errors = process_batch(paths[1:], paths[0],
                                     preset_keys=preset_keys, fundo=fundo)
        print(f"feitas={len(done)} erros={len(errors)}")
        for dest in done:
            print(f"OK {dest}")
        for src, err in errors:
            print(f"ERRO {src}: {err}")
        return 0 if done else 1
    run_gui()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
