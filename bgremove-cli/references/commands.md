# bgremove command reference

Project source: `~/code/bgremove-cli`

## Install

```bash
cd ~/code/bgremove-cli
make install
```

## Help

```bash
bgremove --help
```

## High-quality default

```bash
bgremove input.png
```

Default output: `input_nobg.png`.

## Batch

```bash
bgremove *.jpg -o outputs/
bgremove ./photos -r -o ./photos_nobg
```

## Background color

```bash
bgremove input.png --bgcolor "255 255 255" -o output_white.png
```

## Mask

```bash
bgremove input.png --only-mask -o mask.png
```

## Faster model

```bash
bgremove input.png -m birefnet-general-lite -o output_fast.png
```
