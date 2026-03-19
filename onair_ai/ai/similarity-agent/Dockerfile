# 1. Python 공식 slim 이미지 사용
FROM python:3.10-slim

# 2. 작업 디렉토리 설정
WORKDIR /app

# 3. requirements.txt를 먼저 복사하여 의존성을 설치합니다.
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 4. 전체 앱 소스 코드를 작업 디렉토리로 복사합니다.
#    - 로컬의 'app' 폴더가 컨테이너의 '/app/app' 폴더가 됩니다.
COPY ./app/ .

# 5. FastAPI 서버 실행
#    - '--app-dir /app' 옵션을 추가하여 uvicorn이 '/app'을 프로젝트의 루트로 인식하게 합니다.
#    - 이렇게 하면 'app.main'에서 'app'을 정상적으로 찾을 수 있습니다.
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8007"]

