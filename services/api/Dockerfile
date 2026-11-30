FROM python:3.12-slim

WORKDIR /srv/origintrace

COPY pyproject.toml .
COPY app ./app
RUN pip install --no-cache-dir .

USER 10001
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
