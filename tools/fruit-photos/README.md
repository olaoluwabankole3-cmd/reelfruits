# Fruit motion artwork

The independent ReelFruit prototype uses generated food photography. The three fresh-fruit cutouts and depth maps in this directory produce textured 3D reliefs. The dried fruit cutouts are composited separately because the original animation calls for different shapes to move independently.

To regenerate the fresh-fruit rotation assets:

```sh
blender -b --python tools/render-fruit.py -- tools/fruit-photos /tmp/rf-relief-frames
python tools/pack-fruit.py /tmp/rf-relief-frames dist/assets
```
