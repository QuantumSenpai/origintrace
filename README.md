# OriginTrace

Every copy leaves a trace.

OriginTrace is Team Orbit's project for MLH Hack Days 2026 at GDG On-Campus TIEM. It helps creators register work, investigate suspected copies, and prepare evidence for a platform report they review and send.

The shortlisting demo uploads an image to Cloudinary and returns three edited versions. It can then send two uploaded images to Gemini Flash for a plain-language comparison. The planned product adds deterministic similarity scores, prior-copy checks, Polygon Amoy timestamps, code comparison, and evidence review. A timestamp records when a hash was anchored. Ownership review requires additional evidence.

## Run the demo API

Use Python 3.12 or newer and run these commands from the repository root.

```sh
python3 -m venv .venv
.venv/bin/pip install -e services/api
cp services/api/.env.example services/api/.env
```

Set a private `DEMO_API_TOKEN` and your provider keys in `services/api/.env`. Use test images you have permission to send to Cloudinary and Gemini. Cloudinary returns signed delivery links for demo images. Anyone with a returned link can view that image.

```sh
cd services/api
set -a
. ./.env
set +a
../../.venv/bin/uvicorn app.main:app
```

Open the [local API docs](http://127.0.0.1:8000/docs) or run the two requests below from another shell with `DEMO_API_TOKEN` set.

```sh
curl --fail-with-body http://127.0.0.1:8000/upload \
  -H "X-Demo-Token: $DEMO_API_TOKEN" -F 'file=@original.png'

curl --fail-with-body http://127.0.0.1:8000/explain \
  -H "X-Demo-Token: $DEMO_API_TOKEN" \
  -F 'original=@original.png' -F 'suspect=@edited.jpg'
```

The first request returns crop, resize, and compression URLs. Download one of the variants to use as the suspect image. Check that the second response has `source: "gemini"` when validating the live integration. A template keeps the endpoint usable if Gemini is unavailable.

The [API contract](docs/API_DESIGN.md) covers both the demo routes and the planned product routes.
