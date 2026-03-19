import boto3
from app.core.config import settings

s3 = boto3.client("s3", region_name=settings.AWS_REGION)

def download_from_s3(key, filename):
    s3.download_file(settings.S3_BUCKET, key, filename)

def upload_to_s3(key, filename):
    s3.upload_file(filename, settings.S3_BUCKET, key)
