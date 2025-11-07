"""
Style transfer controller
"""

from fastapi import APIRouter, File, UploadFile, HTTPException, Form
from fastapi.responses import FileResponse
import tempfile
from pathlib import Path

from app.services.style_transfer_service import StyleTransferService
from app.utils.audio import AudioUtils

router = APIRouter()
style_service = StyleTransferService()


@router.post("/style/transfer")
async def transfer_style(
    file: UploadFile = File(...),
    target_style: str = Form("electronic"),
    intensity: float = Form(0.5)
) -> FileResponse:
    """
    Apply AI-powered style transfer to audio track
    """
    if not file.filename.lower().endswith(('.wav', '.mp3', '.flac', '.ogg')):
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format"
        )

    if not (0 <= intensity <= 1):
        raise HTTPException(
            status_code=400,
            detail="Intensity must be between 0 and 1"
        )

    tmp_path = None
    output_path = None
    
    try:
        # Save uploaded file temporarily
        with tempfile.NamedTemporaryFile(
            suffix=Path(file.filename).suffix,
            delete=False
        ) as tmp:
            tmp.write(await file.read())
            tmp_path = tmp.name

        # Load audio
        audio, sr = AudioUtils.load_audio(tmp_path)

        # Apply style transfer
        settings = {'intensity': intensity, 'target_style': target_style}
        transferred = await style_service.transfer_style(
            audio, sr, settings
        )

        # Save result
        output_path = tempfile.mktemp(suffix='.wav')
        AudioUtils.save_audio(transferred, output_path, sr)

        return FileResponse(
            output_path,
            media_type='audio/wav',
            filename=f'{Path(file.filename).stem}_styled.wav'
        )

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Style transfer failed: {str(e)}"
        )

    finally:
        # Cleanup
        if tmp_path:
            Path(tmp_path).unlink(missing_ok=True)
