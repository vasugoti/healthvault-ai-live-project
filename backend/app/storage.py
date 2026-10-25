import io
import os
import logging
from pathlib import Path
from datetime import timedelta
from minio import Minio
from minio.error import S3Error

from app.config import get_settings

logger = logging.getLogger(__name__)
settings = get_settings()

_client: Minio | None = None
_minio_failed: bool = False

STORAGE_DIR = Path(os.getenv("STORAGE_DIR", Path(__file__).resolve().parent.parent / "storage_uploads"))


def get_minio_client() -> Minio | None:
    global _client, _minio_failed
    if _minio_failed:
        return None
    if _client is None:
        try:
            _client = Minio(
                settings.minio_endpoint,
                access_key=settings.minio_root_user,
                secret_key=settings.minio_root_password,
                secure=settings.minio_secure,
            )
        except Exception as e:
            logger.warning(f"Could not initialize MinIO client ({e}). Using local filesystem storage.")
            _minio_failed = True
            return None
    return _client


def ensure_bucket_exists():
    STORAGE_DIR.mkdir(parents=True, exist_ok=True)
    client = get_minio_client()
    if not client:
        return
    try:
        if not client.bucket_exists(settings.minio_bucket):
            client.make_bucket(settings.minio_bucket)
    except Exception as e:
        logger.warning(f"MinIO bucket check failed: {e}. Falling back to local storage.")
        global _minio_failed
        _minio_failed = True


def upload_file(object_key: str, data: bytes, content_type: str) -> str:
    global _minio_failed
    client = get_minio_client()
    if client and not _minio_failed:
        try:
            client.put_object(
                settings.minio_bucket,
                object_key,
                io.BytesIO(data),
                length=len(data),
                content_type=content_type,
            )
            return object_key
        except Exception as e:
            logger.warning(f"MinIO upload failed ({e}). Falling back to local storage...")
            _minio_failed = True

    # Fallback: Local filesystem storage
    local_path = STORAGE_DIR / object_key
    local_path.parent.mkdir(parents=True, exist_ok=True)
    local_path.write_bytes(data)
    logger.info(f"File stored locally at {local_path}")
    return object_key


def get_presigned_url(object_key: str, expiry_seconds: int = 3600) -> str:
    client = get_minio_client()
    if client and not _minio_failed:
        try:
            return client.presigned_get_object(
                settings.minio_bucket,
                object_key,
                expires=timedelta(seconds=expiry_seconds),
            )
        except Exception as e:
            logger.warning(f"MinIO presigned URL failed: {e}")
    # Return direct backend raw stream URL
    return f"/api/v1/documents/raw/{object_key}"


def download_file(object_key: str) -> bytes:
    # Check local filesystem first
    local_path = STORAGE_DIR / object_key
    if local_path.exists():
        return local_path.read_bytes()

    client = get_minio_client()
    if client and not _minio_failed:
        try:
            response = client.get_object(settings.minio_bucket, object_key)
            try:
                return response.read()
            finally:
                response.close()
                response.release_conn()
        except Exception as e:
            logger.warning(f"MinIO download failed: {e}")

    if local_path.exists():
        return local_path.read_bytes()
    raise FileNotFoundError(f"File not found in storage: {object_key}")


def delete_file(object_key: str):
    local_path = STORAGE_DIR / object_key
    if local_path.exists():
        try:
            local_path.unlink()
        except Exception:
            pass

    client = get_minio_client()
    if client and not _minio_failed:
        try:
            client.remove_object(settings.minio_bucket, object_key)
        except Exception:
            pass

