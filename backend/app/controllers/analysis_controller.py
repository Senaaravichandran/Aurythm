"""
Audio analysis controller - handles track analysis endpoints
"""

from fastapi import APIRouter, File, UploadFile, HTTPException
from fastapi.responses import JSONResponse
import tempfile
from pathlib import Path
from typing import Dict, Any

from app.services.audio_analysis import AudioAnalysisService
from app.utils.audio import AudioUtils

router = APIRouter()
analysis_service = AudioAnalysisService()


@router.post("/analyze/track")
async def analyze_track(
    file: UploadFile = File(...)
) -> Dict[str, Any]:
    """
    Analyze a single audio track for beats, key, tempo, and style features
    """
    if not file.filename.lower().endswith(('.wav', '.mp3', '.flac', '.ogg')):
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format. Use WAV, MP3, FLAC, or OGG."
        )

    tmp_path = None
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

        # Run analysis
        analysis = await analysis_service.analyze_track(audio, sr)

        # Format response
        response = {
            'filename': file.filename,
            'duration': len(audio) / sr,
            'sample_rate': sr,
            'analysis': analysis
        }

        return JSONResponse(content=response)

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Analysis failed: {str(e)}"
        )

    finally:
        # Cleanup
        if tmp_path:
            Path(tmp_path).unlink(missing_ok=True)
