---
name: bgremove-cli
description: Use when removing image backgrounds locally with the bgremove CLI, choosing BiRefNet portrait quality settings, batch-processing images, installing or rebuilding the local command, or explaining expected performance. Do not use for general photo editing unrelated to background removal.
---

# bgremove CLI

Use the local `bgremove` command for high-quality background removal when the user wants transparent cutouts, portrait matting, masks, white backgrounds, or batch processing.

## Source of Truth

Treat the project below as the versioned source:

```text
~/code/bgremove-cli
```

The installed command is produced from that project with:

```bash
cd ~/code/bgremove-cli
just install
```

Do not edit `~/.local/bin/bgremove` directly. Modify the source project, reinstall, and test.

## Default Quality Choice

Use the default model unless the user asks for speed:

```bash
bgremove input.png
```

The default is `birefnet-portrait`, which prioritizes human portraits, hair, skin edges, and fine alpha boundaries. It can take about 1-2 minutes per large portrait on Apple M2 because it runs via `rembg`/ONNX CPU.

## Common Commands

Single image, transparent PNG next to source:

```bash
bgremove portrait.jpg
```

Single image with explicit output:

```bash
bgremove portrait.jpg -o portrait_nobg.png
```

Multiple files into a directory:

```bash
bgremove im1.png im2.png im3.png -o outputs/
```

Folder batch:

```bash
bgremove ./photos -o ./photos_nobg
```

Recursive folder batch:

```bash
bgremove ./photos -r -o ./photos_nobg
```

White background instead of transparency:

```bash
bgremove portrait.jpg --bgcolor "255 255 255" -o portrait_white.png
```

Mask only:

```bash
bgremove portrait.jpg --only-mask -o portrait_mask.png
```

Faster but lower-quality fallback:

```bash
bgremove portrait.jpg -m birefnet-general-lite -o portrait_fast.png
```

## Development Workflow

When the user asks to modify, rebuild, or reproduce the CLI:

1. Open `~/code/bgremove-cli`.
2. Edit `src/bgremove_cli/main.py` for behavior changes.
3. Update `README.md` if usage changes.
4. Run:

```bash
cd ~/code/bgremove-cli
just test
just install
```

5. Smoke test on a small image or with `bgremove --help`.

## Troubleshooting

If `bgremove` is missing, run:

```bash
cd ~/code/bgremove-cli
just install
```

If dependencies drift, refresh and reinstall:

```bash
cd ~/code/bgremove-cli
just lock
just install
```

If quality is unexpectedly worse, verify the model is still the default `birefnet-portrait` and not `birefnet-general-lite`.
