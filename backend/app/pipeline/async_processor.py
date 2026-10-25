"""
Direct async document processing pipeline (runs inside FastAPI BackgroundTasks).
Used in production when Celery/Redis workers are not running (e.g. Render / single container).
"""
import uuid
import logging
from datetime import datetime, timezone
from sqlalchemy import select

from app.database import AsyncSessionLocal
from app.models import (
    Document, Metric, ProcessingJob, ProcessingStatus,
    TimelineEvent, TimelineEventType, VerificationStatus, DocumentType
)
from app.storage import download_file
from app.pipeline.ocr import extract_from_document, normalize_metric, parse_reference_range

logger = logging.getLogger(__name__)


async def run_document_pipeline_async(
    document_id: str,
    object_key: str,
    mime_type: str,
    original_filename: str,
):
    doc_uuid = uuid.UUID(document_id)
    logger.info(f"Starting async processing for document {doc_uuid} ({original_filename})")

    # Step 1: Update job to Reading
    async with AsyncSessionLocal() as session:
        job = (await session.execute(
            select(ProcessingJob).where(ProcessingJob.document_id == doc_uuid)
        )).scalar_one_or_none()
        if job:
            job.current_stage = ProcessingStatus.READING
            job.started_at = datetime.now(timezone.utc)
            await session.commit()

    try:
        # Step 2: Download file bytes
        file_bytes = download_file(object_key)

        # Step 3: OCR / AI Extraction with Gemini
        extraction_result = await extract_from_document(file_bytes, mime_type, original_filename)

        # Step 4: Classify Document
        doc_type_str = extraction_result.get("document_type", "other")
        try:
            doc_type = DocumentType(doc_type_str)
        except ValueError:
            doc_type = DocumentType.OTHER

        # Step 5: Normalize extracted metrics
        raw_metrics = extraction_result.get("metrics", [])
        normalized_metrics = []
        for m in raw_metrics:
            try:
                value, unit = normalize_metric(m["raw_value"], m["raw_unit"], m["metric_name"])
                ref_low, ref_high, ref_unit = parse_reference_range(m.get("reference_range"))
                normalized_metrics.append({
                    **m,
                    "value": value,
                    "unit": unit,
                    "reference_range_low": ref_low,
                    "reference_range_high": ref_high,
                    "reference_range_unit": ref_unit,
                })
            except Exception as e:
                logger.warning(f"Could not normalize metric {m.get('metric_name')}: {e}")
                try:
                    value = float(m["raw_value"].replace(",", "."))
                    normalized_metrics.append({
                        **m,
                        "value": value,
                        "unit": m.get("raw_unit", ""),
                        "reference_range_low": None,
                        "reference_range_high": None,
                        "reference_range_unit": None,
                        "confidence_score": min(m.get("confidence_score", 0.5), 0.4),
                    })
                except Exception:
                    continue

        report_date_str = extraction_result.get("report_date")
        report_date = None
        if report_date_str:
            try:
                report_date = datetime.strptime(report_date_str, "%Y-%m-%d").replace(tzinfo=timezone.utc)
            except Exception:
                pass

        # Step 6: Save Document and Metrics in DB
        async with AsyncSessionLocal() as session:
            doc = (await session.execute(
                select(Document).where(Document.id == doc_uuid)
            )).scalar_one_or_none()
            if not doc:
                logger.error(f"Document {doc_uuid} not found during processing save")
                return

            doc.document_type = doc_type
            doc.processing_status = ProcessingStatus.READY
            doc.lab_name = extraction_result.get("lab_name")
            doc.doctor_name = extraction_result.get("doctor_name")
            doc.page_count = extraction_result.get("page_count")
            doc.report_date = report_date
            doc.extracted_values_count = len(normalized_metrics)

            for m in normalized_metrics:
                metric = Metric(
                    user_id=doc.user_id,
                    document_id=doc_uuid,
                    metric_name=m["metric_name"],
                    metric_category=m.get("metric_category", doc_type_str),
                    value=m["value"],
                    unit=m["unit"],
                    raw_value=m["raw_value"],
                    raw_unit=m["raw_unit"],
                    measured_at=report_date,
                    reference_range_low=m.get("reference_range_low"),
                    reference_range_high=m.get("reference_range_high"),
                    reference_range_unit=m.get("reference_range_unit"),
                    confidence_score=m.get("confidence_score", 1.0),
                    verification_status=VerificationStatus.UNVERIFIED,
                    source_page=m.get("source_page"),
                    source_location=m.get("source_location"),
                )
                session.add(metric)

            # Add Timeline Event
            session.add(TimelineEvent(
                user_id=doc.user_id,
                event_type=TimelineEventType.DOCUMENT_PROCESSED,
                title=f"Report processed: {doc.original_filename}",
                description=f"Extracted {len(normalized_metrics)} health metrics from {doc_type_str} report.",
                document_id=doc_uuid,
                event_metadata={"metric_count": len(normalized_metrics), "document_type": doc_type_str},
            ))

            # Update Job
            job = (await session.execute(
                select(ProcessingJob).where(ProcessingJob.document_id == doc_uuid)
            )).scalar_one_or_none()
            if job:
                job.current_stage = ProcessingStatus.READY
                job.completed_at = datetime.now(timezone.utc)

            await session.commit()
            logger.info(f"Document {doc_uuid} successfully processed with {len(normalized_metrics)} metrics.")

    except Exception as e:
        logger.error(f"Async processing failed for document {doc_uuid}: {e}", exc_info=True)
        async with AsyncSessionLocal() as session:
            doc = (await session.execute(
                select(Document).where(Document.id == doc_uuid)
            )).scalar_one_or_none()
            if doc:
                doc.processing_status = ProcessingStatus.FAILED
                doc.processing_error = str(e)[:500]

            job = (await session.execute(
                select(ProcessingJob).where(ProcessingJob.document_id == doc_uuid)
            )).scalar_one_or_none()
            if job:
                job.current_stage = ProcessingStatus.FAILED
                job.error_message = str(e)[:500]
                job.completed_at = datetime.now(timezone.utc)

            await session.commit()
