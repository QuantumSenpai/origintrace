# OriginTrace API

The shortlisting demo uses multipart image uploads and returns JSON.

| Method and path | Request | Response |
| --- | --- | --- |
| `GET /health` | — | Liveness status |
| `POST /upload` | `file` (JPEG, PNG or WebP) | `public_id`, `original_url`, `variants` (named image URLs) |
| `POST /explain` | `original` and `suspect` (JPEG, PNG or WebP) | `explanation`, `source` (`gemini` or `template`) |

Both POST routes require an `X-Demo-Token` header. Each image is limited to 5 MiB and 20 megapixels. Variant keys are `crop`, `resize` and `compress`. Cloudinary errors return 502. When Gemini is unavailable, the explanation response uses the template with `source: "template"`.

## Planned product API

| Method and path | Request | Response |
| --- | --- | --- |
| `POST /works` | Multipart file and work type | ID, SHA-256, pHash, watermark ID, transaction hash, certificate URL and prior-copy flag |
| `GET /works/{id}` | Work ID | Work and matches |
| `POST /works/{id}/scan` | Work ID | Candidate URLs, scores, labels and explanations |
| `POST /check` | Suspect URL or uploaded file | Best match, score, watermark result and evidence |
| `POST /code/compare` | Repository URL and work ID | File and repository similarity, matching fragments and license |
| `POST /disputes/{work_id}` | Evidence files | Evidence score and review status |
| `POST /notices/{match_id}` | Match ID | Proof PDF URL, email draft and platform form URL |
| `POST /notices/{match_id}/send` | Explicit confirmation of the reviewed draft | Delivery status and message ID |
| `GET /dashboard` | — | Summary counts and heatmap points |

Certificate and anchor fields can be null while a prior-copy finding awaits review. Similarity and evidence scores come from deterministic rules. Gemini supplies prose.
