import os

import torch
import edge_tts

from fastapi import FastAPI, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from transformers import AutoTokenizer, AutoModelForSeq2SeqLM
from IndicTransToolkit import IndicProcessor


app = FastAPI(
    title="LearnLink AI Translation API",
    description="Hindi ↔ Santali AI Translation",
    version="1.0"
)


# CORS configuration
CORS_ORIGINS = os.getenv(
    "CORS_ORIGINS",
    "http://localhost:5173,http://127.0.0.1:5173"
)

allowed_origins = [
    origin.strip()
    for origin in CORS_ORIGINS.split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


# Translation model
MODEL_PATH = os.getenv(
    "MODEL_PATH",
    "/home/msanthosh/.cache/huggingface/hub/"
    "models--ai4bharat--indictrans2-indic-indic-dist-320M/"
    "snapshots/ffb7582b6d43791f1fb26b2153fc065f2e9ea575"
)

tokenizer = None
model = None
processor = None


# Request validation
class TranslationRequest(BaseModel):
    text: str = Field(
        ...,
        min_length=1,
        max_length=1000
    )

    source_language: str = Field(
        ...,
        min_length=1,
        max_length=20
    )

    target_language: str = Field(
        ...,
        min_length=1,
        max_length=20
    )


class SpeechRequest(BaseModel):
    text: str = Field(
        ...,
        min_length=1,
        max_length=1000
    )

    voice: str = Field(
        default="hi-IN-SwaraNeural",
        min_length=1
    )


# Load AI model
@app.on_event("startup")
def load_model():
    global tokenizer, model, processor

    print("Loading LearnLink AI translation model...")

    tokenizer = AutoTokenizer.from_pretrained(
        MODEL_PATH,
        trust_remote_code=True,
        local_files_only=True
    )

    model = AutoModelForSeq2SeqLM.from_pretrained(
        MODEL_PATH,
        trust_remote_code=True,
        local_files_only=True
    )

    model.eval()

    processor = IndicProcessor(inference=True)

    print("Translation model loaded successfully!")


# Home
@app.get("/")
def home():
    return {
        "message": "LearnLink AI Translation API is running"
    }


# Health check
@app.get("/health")
def health():
    return {
        "status": "healthy" if model is not None else "unhealthy",
        "model_loaded": model is not None
    }


# Hindi ↔ Santali translation
@app.post("/translate")
def translate(request: TranslationRequest):

    if model is None:
        raise HTTPException(
            status_code=503,
            detail="Translation model is not loaded"
        )

    language_codes = {
        "Hindi": "hin_Deva",
        "Santali": "sat_Olck",
        "hin_Deva": "hin_Deva",
        "sat_Olck": "sat_Olck"
    }

    if request.source_language not in language_codes:
        raise HTTPException(
            status_code=400,
            detail="Unsupported source language"
        )

    if request.target_language not in language_codes:
        raise HTTPException(
            status_code=400,
            detail="Unsupported target language"
        )

    if not request.text.strip():
        raise HTTPException(
            status_code=400,
            detail="Text cannot be empty"
        )

    source_code = language_codes[request.source_language]
    target_code = language_codes[request.target_language]

    if source_code == target_code:
        raise HTTPException(
            status_code=400,
            detail="Source and target languages must be different"
        )

    try:
        batch = processor.preprocess_batch(
            [request.text],
            src_lang=source_code,
            tgt_lang=target_code
        )

        inputs = tokenizer(
            batch,
            padding=True,
            truncation=True,
            return_tensors="pt"
        )

        with torch.no_grad():
            generated_tokens = model.generate(
                **inputs,
                use_cache=False,
                min_length=1,
                max_length=128,
                num_beams=1,
                num_return_sequences=1
            )

        decoded = tokenizer.batch_decode(
            generated_tokens,
            skip_special_tokens=True
        )

        translated_text = processor.postprocess_batch(
            decoded,
            lang=target_code
        )[0]

        return {
            "original_text": request.text,
            "translated_text": translated_text,
            "source_language": request.source_language,
            "target_language": request.target_language
        }

    except Exception as error:
        print(f"Translation error: {error}")

        raise HTTPException(
            status_code=500,
            detail="Translation failed. Please try again later."
        )


# Hindi text-to-speech
@app.post("/speak")
async def speak(request: SpeechRequest):

    if not request.text.strip():
        raise HTTPException(
            status_code=400,
            detail="Text cannot be empty"
        )

    allowed_voices = [
        "hi-IN-SwaraNeural",
        "hi-IN-MadhurNeural"
    ]

    if request.voice not in allowed_voices:
        raise HTTPException(
            status_code=400,
            detail="Unsupported voice"
        )

    try:
        communicate = edge_tts.Communicate(
            request.text,
            request.voice
        )

        audio_data = bytearray()

        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                audio_data.extend(chunk["data"])

        if not audio_data:
            raise RuntimeError("Audio generation returned no data")

        return Response(
            content=bytes(audio_data),
            media_type="audio/mpeg"
        )

    except Exception as error:
        print(f"Speech generation error: {error}")

        raise HTTPException(
            status_code=500,
            detail="Speech generation failed. Please try again later."
        )