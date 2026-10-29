from io import BytesIO
from pathlib import Path
from uuid import uuid4
import warnings

from fastapi import HTTPException
from PIL import Image, ImageOps, UnidentifiedImageError

MAX_UPLOAD_BYTES = 10 * 1024 * 1024
MAX_IMAGE_PIXELS = 20_000_000


def save_product_image(data: bytes, directory: Path) -> str:
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(413, "Фотография должна быть не больше 10 МБ")
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)
            with Image.open(BytesIO(data)) as source:
                if source.format not in {"JPEG", "PNG", "WEBP"}:
                    raise HTTPException(415, "Выбери фотографию JPEG, PNG или WebP")
                if source.width * source.height > MAX_IMAGE_PIXELS:
                    raise HTTPException(413, "Слишком большое разрешение фотографии")
                source.load()
                image = ImageOps.exif_transpose(source)
                image.thumbnail((1600, 1600))
                rgba = image.convert("RGBA")
                normalized = Image.new("RGB", rgba.size, "white")
                normalized.paste(rgba, mask=rgba.getchannel("A"))
                output = BytesIO()
                normalized.save(output, format="JPEG", quality=88, optimize=True)
    except (UnidentifiedImageError, OSError, ValueError, Image.DecompressionBombError, Image.DecompressionBombWarning):
        raise HTTPException(415, "Не удалось прочитать фотографию")
    directory.mkdir(parents=True, exist_ok=True)
    filename = f"{uuid4().hex}.jpg"
    (directory / filename).write_bytes(output.getvalue())
    return f"/media/products/{filename}"
