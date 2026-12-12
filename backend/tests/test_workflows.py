"""End-to-end builder -> publish -> respond -> results workflows and data-integrity guards."""

import csv
import io
from pathlib import Path

from fastapi.testclient import TestClient

from app.config import get_settings


def _new_form(client: TestClient, title: str = "Workflow form") -> dict:
    res = client.post("/api/forms", json={"title": title})
    assert res.status_code == 201, res.text
    return res.json()


def _add_question(client: TestClient, form_id: str, payload: dict) -> dict:
    res = client.post(f"/api/forms/{form_id}/questions", json=payload)
    assert res.status_code == 201, res.text
    return res.json()


def _signup_headers(anon_client: TestClient, email: str) -> dict[str, str]:
    res = anon_client.post(
        "/api/auth/signup", json={"email": email, "password": "secure-password-1"}
    )
    assert res.status_code == 201, res.text
    return {"Authorization": f"Bearer {res.json()['access_token']}"}


def test_every_question_type_round_trips_to_results_and_csv(
    client: TestClient,
    anon_client: TestClient,
    monkeypatch,
    tmp_path: Path,
) -> None:
    monkeypatch.setattr(get_settings(), "upload_dir", str(tmp_path / "uploads"))
    form = _new_form(client, "All types")
    fid = form["id"]
    # Replace the starter question so the form contains exactly the questions below.
    starter_id = form["questions"][0]["id"]

    q = {}
    q["short"] = _add_question(client, fid, {"type": "short_text", "title": "Name", "required": True})
    q["long"] = _add_question(client, fid, {"type": "long_text", "title": "Bio"})
    q["email"] = _add_question(client, fid, {"type": "email", "title": "Email", "required": True})
    q["number"] = _add_question(
        client,
        fid,
        {"type": "number", "title": "Age", "settings": {"min_value": "18", "max_value": 99}},
    )
    q["mc"] = _add_question(
        client,
        fid,
        {
            "type": "multiple_choice",
            "title": "Pick toppings",
            "settings": {"allow_multiple": True},
            "options": [{"label": "Cheese"}, {"label": "Olives"}, {"label": "Basil"}],
        },
    )
    q["dropdown"] = _add_question(
        client,
        fid,
        {"type": "dropdown", "title": "Country", "options": [{"label": "India"}, {"label": "Japan"}]},
    )
    q["yes_no"] = _add_question(client, fid, {"type": "yes_no", "title": "Subscribe?"})
    q["rating"] = _add_question(
        client, fid, {"type": "rating", "title": "Rate us", "settings": {"rating_max": 10}}
    )
    q["file"] = _add_question(
        client,
        fid,
        {"type": "file_upload", "title": "CV", "settings": {"allowed_extensions": ["txt"]}},
    )
    assert client.delete(f"/api/forms/{fid}/questions/{starter_id}").status_code == 204
    assert q["number"]["settings"]["min_value"] == 18  # numeric strings are coerced

    # Reorder: move rating first, then confirm order persists on reload.
    ids = [q[k]["id"] for k in q]
    new_order = [q["rating"]["id"]] + [i for i in ids if i != q["rating"]["id"]]
    assert client.put(f"/api/forms/{fid}/questions/reorder", json={"question_ids": new_order}).status_code == 200
    assert [x["id"] for x in client.get(f"/api/forms/{fid}").json()["questions"]] == new_order

    slug = client.post(f"/api/forms/{fid}/publish").json()["slug"]

    upload = anon_client.post(
        f"/api/public/forms/{slug}/upload?question_id={q['file']['id']}",
        files={"file": ("cv.txt", b"hello world", "text/plain")},
    )
    assert upload.status_code == 201, upload.text
    file_meta = upload.json()

    mc_opts = [o["id"] for o in q["mc"]["options"]]
    answers = {
        q["short"]["id"]: "  Asha  ",
        q["long"]["id"]: "Line one\nLine two",
        q["email"]["id"]: "Asha@Example.com",
        q["number"]["id"]: "42",
        q["mc"]["id"]: [mc_opts[0], mc_opts[2]],
        q["dropdown"]["id"]: q["dropdown"]["options"][1]["id"],
        q["yes_no"]["id"]: True,
        q["rating"]["id"]: 9,
        # Spoofed metadata must be replaced by the server-side upload record.
        q["file"]["id"]: {**file_meta, "filename": "evil.exe", "size_bytes": 999999},
    }
    started = anon_client.post(f"/api/public/forms/{slug}/responses", json={"answers": []})
    rid = started.json()["response_id"]
    submit = anon_client.post(
        f"/api/public/responses/{rid}/submit",
        json={"answers": [{"question_id": k, "value": v} for k, v in answers.items()]},
    )
    assert submit.status_code == 200, submit.text

    # Duplicate submission is blocked.
    again = anon_client.post(f"/api/public/responses/{rid}/submit", json={"answers": []})
    assert again.status_code == 409

    summary = client.get(f"/api/forms/{fid}/results/summary").json()
    assert summary["submissions"] == 1
    by_q = {b["question_id"]: b for b in summary["questions"]}
    mc_counts = {o["label"]: o["count"] for o in by_q[q["mc"]["id"]]["stats"]["options"]}
    assert mc_counts == {"Cheese": 1, "Olives": 0, "Basil": 1}
    assert by_q[q["rating"]["id"]]["stats"]["average"] == 9
    assert by_q[q["number"]["id"]]["stats"]["max"] == 42
    yes = next(o for o in by_q[q["yes_no"]["id"]]["stats"]["options"] if o["label"] == "Yes")
    assert yes["count"] == 1

    detail = client.get(f"/api/forms/{fid}/results/responses/{rid}").json()
    display = {c["question_id"]: c["display_value"] for c in detail["answers"]}
    assert display[q["short"]["id"]] == "Asha"
    assert display[q["email"]["id"]] == "Asha@example.com"
    assert display[q["mc"]["id"]] == "Cheese, Basil"
    assert display[q["dropdown"]["id"]] == "Japan"
    assert display[q["yes_no"]["id"]] == "Yes"
    assert display[q["file"]["id"]] == "cv.txt"
    raw_file = next(c["raw_value"] for c in detail["answers"] if c["question_id"] == q["file"]["id"])
    assert raw_file["size_bytes"] == len(b"hello world")

    download = client.get(f"/api/forms/{fid}/results/files/{file_meta['file_id']}")
    assert download.status_code == 200
    assert download.content == b"hello world"
    assert download.headers["x-content-type-options"] == "nosniff"

    csv_res = client.get(f"/api/forms/{fid}/results/export.csv")
    rows = list(csv.reader(io.StringIO(csv_res.text)))
    assert len(rows) == 2
    header, row = rows
    assert header[0] == "Response ID" and "Pick toppings" in header
    assert row[header.index("Pick toppings")] == "Cheese, Basil"
    assert row[header.index("Rate us")] == "9"

    forms = {f["id"]: f for f in client.get("/api/forms").json()}
    assert forms[fid]["response_count"] == 1


def test_question_settings_are_validated(client: TestClient) -> None:
    fid = _new_form(client)["id"]
    bad_payloads = [
        {"type": "number", "settings": {"min_value": "abc"}},
        {"type": "number", "settings": {"min_value": 10, "max_value": 5}},
        {"type": "rating", "settings": {"rating_max": "lots"}},
        {"type": "short_text", "settings": {"max_chars": 0}},
        {"type": "file_upload", "settings": {"max_file_size_mb": 100}},
        {"type": "file_upload", "settings": {"allowed_extensions": "pdf"}},
    ]
    for payload in bad_payloads:
        res = client.post(f"/api/forms/{fid}/questions", json=payload)
        assert res.status_code == 422, (payload, res.text)

    rating = _add_question(client, fid, {"type": "rating", "settings": {"rating_max": 50}})
    assert rating["settings"]["rating_max"] == 10
    patched = client.patch(
        f"/api/forms/{fid}/questions/{rating['id']}", json={"settings": {"rating_max": "x"}}
    )
    assert patched.status_code == 422


def test_publish_blocks_choice_question_without_options(client: TestClient) -> None:
    form = _new_form(client)
    fid = form["id"]
    _add_question(client, fid, {"type": "dropdown", "title": "Empty", "options": []})
    res = client.post(f"/api/forms/{fid}/publish")
    assert res.status_code == 400
    assert "choice" in res.json()["detail"]


def test_file_answer_cannot_reuse_upload_from_another_question(
    client: TestClient,
    anon_client: TestClient,
    monkeypatch,
    tmp_path: Path,
) -> None:
    monkeypatch.setattr(get_settings(), "upload_dir", str(tmp_path / "uploads"))
    form = _new_form(client)
    fid = form["id"]
    q1 = client.patch(
        f"/api/forms/{fid}/questions/{form['questions'][0]['id']}",
        json={"type": "file_upload", "settings": {"allowed_extensions": ["txt"]}},
    ).json()
    q2 = _add_question(client, fid, {"type": "file_upload", "settings": {"allowed_extensions": ["txt"]}})
    slug = client.post(f"/api/forms/{fid}/publish").json()["slug"]

    meta = anon_client.post(
        f"/api/public/forms/{slug}/upload?question_id={q1['id']}",
        files={"file": ("a.txt", b"abc", "text/plain")},
    ).json()
    res = anon_client.post(
        f"/api/public/forms/{slug}/responses",
        json={"answers": [{"question_id": q2["id"], "value": meta}]},
    )
    assert res.status_code == 422
    assert q2["id"] in res.json()["detail"]["field_errors"]


def test_unpublish_blocks_new_and_in_progress_responses(
    client: TestClient, anon_client: TestClient
) -> None:
    form = _new_form(client)
    fid = form["id"]
    qid = form["questions"][0]["id"]
    slug = client.post(f"/api/forms/{fid}/publish").json()["slug"]

    started = anon_client.post(
        f"/api/public/forms/{slug}/responses",
        json={"answers": [{"question_id": qid, "value": "hi"}]},
    )
    rid = started.json()["response_id"]

    # The published link is stable across republishing.
    assert client.post(f"/api/forms/{fid}/publish").json()["slug"] == slug

    client.post(f"/api/forms/{fid}/unpublish")
    assert anon_client.get(f"/api/public/forms/{slug}").status_code == 404
    assert anon_client.post(f"/api/public/forms/{slug}/responses", json={"answers": []}).status_code == 404
    assert anon_client.post(f"/api/public/responses/{rid}/submit", json={"answers": []}).status_code == 404

    # Draft forms are never publicly reachable.
    draft = _new_form(client, "Never published")
    assert anon_client.get(f"/api/public/forms/{draft['slug']}").status_code == 404


def test_public_payload_exposes_no_creator_information(
    client: TestClient, anon_client: TestClient
) -> None:
    form = _new_form(client)
    slug = client.post(f"/api/forms/{form['id']}/publish").json()["slug"]
    res = anon_client.get(f"/api/public/forms/{slug}")
    assert res.status_code == 200
    body = res.text
    me = client.get("/api/auth/me").json()
    assert "user_id" not in res.json()
    assert me["email"] not in body
    assert me["id"] not in body


def test_other_users_cannot_read_results_csv_or_files(
    client: TestClient, anon_client: TestClient
) -> None:
    fid = client.get("/api/forms").json()[0]["id"]
    headers = _signup_headers(anon_client, "intruder@example.com")
    for path in (
        f"/api/forms/{fid}",
        f"/api/forms/{fid}/results/summary",
        f"/api/forms/{fid}/results/responses",
        f"/api/forms/{fid}/results/export.csv",
        f"/api/forms/{fid}/results/files/any-file",
    ):
        res = anon_client.get(path, headers=headers)
        assert res.status_code == 403, (path, res.status_code)
    assert anon_client.post(f"/api/forms/{fid}/publish", headers=headers).status_code == 403
    assert anon_client.delete(f"/api/forms/{fid}", headers=headers).status_code == 403
