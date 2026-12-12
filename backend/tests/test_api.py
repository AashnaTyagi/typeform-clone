"""Phase 1 backend API, schema, validation, and integrity test suite."""

from pathlib import Path

from fastapi.testclient import TestClient
from sqlalchemy import text
from sqlalchemy.orm import Session, sessionmaker

from app.config import get_settings
from app.models import Answer, Form, Question
from app.services.seed_service import seed_database_if_empty


def test_health_and_sqlite_foreign_keys_enabled(
    client: TestClient,
    db_session_factory: sessionmaker[Session],
) -> None:
    res = client.get("/api/health")
    assert res.status_code == 200
    assert res.json() == {"status": "ok", "app": "TypeForm"}

    with db_session_factory() as db:
        fk_enabled = db.execute(text("PRAGMA foreign_keys")).scalar()
        assert fk_enabled == 1

        fk_rows = db.execute(text("PRAGMA foreign_key_list('answers')")).mappings().all()
        q_fk = next(row for row in fk_rows if row["from"] == "question_id")
        assert q_fk["on_delete"] == "NO ACTION"


def test_seed_is_idempotent_and_populates_expected_data(
    client: TestClient,
    db_session_factory: sessionmaker[Session],
) -> None:
    with db_session_factory() as db:
        ran_again = seed_database_if_empty(db)
        assert ran_again is False

    forms = client.get("/api/forms").json()
    assert len(forms) == 3

    by_slug = {f["slug"]: f for f in forms}
    assert by_slug["event-registration"]["status"] == "published"
    assert by_slug["event-registration"]["response_count"] >= 15
    assert by_slug["product-feedback"]["status"] == "published"
    assert by_slug["product-feedback"]["response_count"] >= 15
    assert by_slug["customer-onboarding-draft"]["status"] == "draft"

    # Deleting all forms must not cause seed_database_if_empty to re-seed on restart
    for f in forms:
        assert client.delete(f"/api/forms/{f['id']}").status_code == 204
    with db_session_factory() as db:
        assert seed_database_if_empty(db) is False
    assert client.get("/api/forms").json() == []


def test_form_crud_duplicate_publish_unpublish_and_delete_with_responses(
    client: TestClient,
) -> None:
    # Delete seeded published form that has responses (tests answers.question_id ON DELETE NO ACTION)
    forms = client.get("/api/forms").json()
    event_form = next(f for f in forms if f["slug"] == "event-registration")
    del_res = client.delete(f"/api/forms/{event_form['id']}")
    assert del_res.status_code == 204
    assert client.get(f"/api/forms/{event_form['id']}").status_code == 404

    # Create a new form, update settings, duplicate, publish, unpublish
    create_res = client.post("/api/forms", json={"title": "Workshop Intake"})
    assert create_res.status_code == 201
    created = create_res.json()
    form_id = created["id"]
    assert len(created["questions"]) == 1

    patch_res = client.patch(
        f"/api/forms/{form_id}",
        json={
            "title": "Workshop Intake 2026",
            "settings": {
                "show_progress_bar": False,
                "show_navigation_arrows": True,
                "show_question_number": True,
                "confirm_button_text": "Next",
            },
        },
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["settings"]["confirm_button_text"] == "Next"

    dup_res = client.post(f"/api/forms/{form_id}/duplicate")
    assert dup_res.status_code == 201
    dup = dup_res.json()
    assert dup["status"] == "draft"
    assert dup["title"] == "Workshop Intake 2026 (Copy)"
    assert dup["slug"] != created["slug"]

    pub_res = client.post(f"/api/forms/{form_id}/publish")
    assert pub_res.status_code == 200
    assert pub_res.json()["status"] == "published"

    unpub_res = client.post(f"/api/forms/{form_id}/unpublish")
    assert unpub_res.status_code == 200
    assert unpub_res.json()["status"] == "draft"


def test_question_reorder_and_type_change_soft_deletes_when_answered(
    client: TestClient,
    db_session_factory: sessionmaker[Session],
) -> None:
    form = client.post("/api/forms", json={"title": "Type Change Check"}).json()
    form_id = form["id"]
    q1 = form["questions"][0]

    q2 = client.post(
        f"/api/forms/{form_id}/questions",
        json={"type": "email", "title": "Email address", "required": True},
    ).json()

    # Reorder
    reorder_res = client.put(
        f"/api/forms/{form_id}/questions/reorder",
        json={"question_ids": [q2["id"], q1["id"]]},
    )
    assert reorder_res.status_code == 200
    assert [q["id"] for q in reorder_res.json()] == [q2["id"], q1["id"]]

    # Publish & submit one response answering q1
    pub = client.post(f"/api/forms/{form_id}/publish").json()
    start = client.post(
        f"/api/public/forms/{pub['slug']}/responses",
        json={"answers": [{"question_id": q1["id"], "value": "Initial text answer"}]},
    )
    assert start.status_code == 201
    resp_id = start.json()["response_id"]

    sub = client.post(
        f"/api/public/responses/{resp_id}/submit",
        json={"answers": [{"question_id": q2["id"], "value": "alex@example.com"}]},
    )
    assert sub.status_code == 200

    # Changing type of answered q1 must soft-delete q1 and create a new question
    change_res = client.patch(
        f"/api/forms/{form_id}/questions/{q1['id']}",
        json={"type": "multiple_choice", "title": "Pick one"},
    )
    assert change_res.status_code == 200
    replacement = change_res.json()
    assert replacement["id"] != q1["id"]
    assert replacement["replaced_question_id"] == q1["id"]
    assert replacement["type"] == "multiple_choice"
    assert replacement["position"] == 1

    with db_session_factory() as db:
        old_q = db.get(Question, q1["id"])
        assert old_q is not None
        assert old_q.deleted_at is not None
        old_answer = db.query(Answer).filter(Answer.question_id == q1["id"]).first()
        assert old_answer is not None
        assert old_answer.value == "Initial text answer"


def test_public_snapshot_isolation_view_tracking_validation_and_post_submit_lock(
    client: TestClient,
) -> None:
    # Draft form unavailable publicly
    assert client.get("/api/public/forms/customer-onboarding-draft").status_code == 404

    # Create and publish a form covering validation edge cases
    form = client.post("/api/forms", json={"title": "Validation Form"}).json()
    fid = form["id"]
    q_text = form["questions"][0]["id"]
    client.patch(f"/api/forms/{fid}/questions/{q_text}", json={"required": True})

    q_email = client.post(
        f"/api/forms/{fid}/questions",
        json={"type": "email", "title": "Email", "required": True},
    ).json()["id"]
    q_num = client.post(
        f"/api/forms/{fid}/questions",
        json={
            "type": "number",
            "title": "Age",
            "required": True,
            "settings": {"min_value": 18, "max_value": 99},
        },
    ).json()["id"]
    q_mc = client.post(
        f"/api/forms/{fid}/questions",
        json={
            "type": "multiple_choice",
            "title": "Plan",
            "required": True,
            "options": [{"label": "Starter"}, {"label": "Pro"}],
        },
    ).json()
    valid_opt_id = q_mc["options"][0]["id"]

    pub = client.post(f"/api/forms/{fid}/publish").json()
    slug = pub["slug"]

    # Edit draft title & add a question AFTER publish -> live snapshot must stay unchanged
    client.patch(f"/api/forms/{fid}", json={"title": "Validation Form Draft Edit"})
    client.post(f"/api/forms/{fid}/questions", json={"type": "yes_no", "title": "Draft only Q"})

    live = client.get(f"/api/public/forms/{slug}").json()
    assert live["title"] == "Validation Form"
    assert len(live["questions"]) == 4

    # GET does not increment view count; explicit /view increments by 1
    client.get(f"/api/public/forms/{slug}")
    assert client.get(f"/api/forms/{fid}").json()["views"] == 0
    assert client.post(f"/api/public/forms/{slug}/view").json()["views"] == 1

    # Invalid partial answer rejected
    bad_start = client.post(
        f"/api/public/forms/{slug}/responses",
        json={"answers": [{"question_id": q_email, "value": "not-an-email"}]},
    )
    assert bad_start.status_code == 422
    assert q_email in bad_start.json()["detail"]["field_errors"]

    # Create response on first valid answer
    ok_start = client.post(
        f"/api/public/forms/{slug}/responses",
        json={"answers": [{"question_id": q_text, "value": "=HYPERLINK(\"http://evil\")"}]},
    )
    assert ok_start.status_code == 201
    resp_id = ok_start.json()["response_id"]

    # Validation failures on submit (missing required, invalid range, foreign option)
    bad_submit = client.post(
        f"/api/public/responses/{resp_id}/submit",
        json={
            "answers": [
                {"question_id": q_email, "value": "valid@example.com"},
                {"question_id": q_num, "value": 10},
                {"question_id": q_mc["id"], "value": "nonexistent-option-id"},
            ]
        },
    )
    assert bad_submit.status_code == 422
    errors = bad_submit.json()["detail"]["field_errors"]
    assert q_num in errors
    assert q_mc["id"] in errors

    # Valid submit succeeds
    good_submit = client.post(
        f"/api/public/responses/{resp_id}/submit",
        json={
            "answers": [
                {"question_id": q_email, "value": "valid@example.com"},
                {"question_id": q_num, "value": 25},
                {"question_id": q_mc["id"], "value": valid_opt_id},
            ]
        },
    )
    assert good_submit.status_code == 200

    # Double submit rejected
    double_submit = client.post(f"/api/public/responses/{resp_id}/submit", json={"answers": []})
    assert double_submit.status_code == 409

    # Answer update after submit rejected
    post_submit_patch = client.patch(
        f"/api/public/responses/{resp_id}/answers",
        json={"answers": [{"question_id": q_text, "value": "Tampered"}]},
    )
    assert post_submit_patch.status_code == 409

    # Results & CSV injection escaping check
    summary = client.get(f"/api/forms/{fid}/results/summary").json()
    assert summary["views"] == 1
    assert summary["starts"] == 1
    assert summary["submissions"] == 1
    assert summary["completion_rate"] == 100.0

    csv_res = client.get(f"/api/forms/{fid}/results/export.csv")
    assert csv_res.status_code == 200
    assert "'=HYPERLINK" in csv_res.text


def test_auth_signup_login_me_and_cross_user_isolation(
    anon_client: TestClient,
) -> None:
    # Protected endpoints require authentication
    assert anon_client.get("/api/forms").status_code == 401
    assert anon_client.get("/api/auth/me").status_code == 401

    # Public form endpoints stay open without authentication
    pub_open = anon_client.get("/api/public/forms/event-registration")
    assert pub_open.status_code == 200

    # Signup creates a new user and returns a valid JWT
    signup_res = anon_client.post(
        "/api/auth/signup",
        json={
            "name": "Alice Tester",
            "email": "Alice@Example.com",
            "password": "secure-password-1",
        },
    )
    assert signup_res.status_code == 201
    signup_body = signup_res.json()
    assert signup_body["token_type"] == "bearer"
    assert signup_body["user"]["email"] == "alice@example.com"
    alice_headers = {"Authorization": f"Bearer {signup_body['access_token']}"}

    # Duplicate email rejected (case-insensitive)
    dup_res = anon_client.post(
        "/api/auth/signup",
        json={
            "name": "Alice Again",
            "email": "alice@example.com",
            "password": "secure-password-2",
        },
    )
    assert dup_res.status_code == 409

    # Wrong password rejected
    bad_login = anon_client.post(
        "/api/auth/login",
        json={"email": "alice@example.com", "password": "wrong-password"},
    )
    assert bad_login.status_code == 401

    # Valid login succeeds & /api/auth/me resolves current user
    ok_login = anon_client.post(
        "/api/auth/login",
        json={"email": "alice@example.com", "password": "secure-password-1"},
    )
    assert ok_login.status_code == 200
    alice_token = ok_login.json()["access_token"]
    me_res = anon_client.get("/api/auth/me", headers={"Authorization": f"Bearer {alice_token}"})
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "alice@example.com"

    # Alice sees 0 forms initially (seeded forms belong to creator@example.com)
    assert anon_client.get("/api/forms", headers=alice_headers).json() == []
    alice_form = anon_client.post(
        "/api/forms",
        json={"title": "Alice Private Form"},
        headers=alice_headers,
    ).json()
    alice_fid = alice_form["id"]

    # Second user Bob signs up and cannot access Alice's form or results
    bob_signup = anon_client.post(
        "/api/auth/signup",
        json={
            "name": "Bob Reviewer",
            "email": "bob@example.com",
            "password": "bob-password-1",
        },
    )
    assert bob_signup.status_code == 201
    bob_headers = {"Authorization": f"Bearer {bob_signup.json()['access_token']}"}

    assert anon_client.get(f"/api/forms/{alice_fid}", headers=bob_headers).status_code == 403
    assert (
        anon_client.patch(
            f"/api/forms/{alice_fid}",
            json={"title": "Hijacked"},
            headers=bob_headers,
        ).status_code
        == 403
    )
    assert (
        anon_client.post(
            f"/api/forms/{alice_fid}/questions",
            json={"type": "short_text", "title": "Injected"},
            headers=bob_headers,
        ).status_code
        == 403
    )
    assert (
        anon_client.get(f"/api/forms/{alice_fid}/results/summary", headers=bob_headers).status_code
        == 403
    )
    assert anon_client.delete(f"/api/forms/{alice_fid}", headers=bob_headers).status_code == 403


def test_form_settings_persistence_and_public_enforcement(
    client: TestClient,
) -> None:
    created = client.post("/api/forms", json={"title": "Access Limits Form"}).json()
    fid = created["id"]
    qid = created["questions"][0]["id"]

    # Persist hide_branding, free_navigation, max_responses=1, and custom closed_message
    patch_res = client.patch(
        f"/api/forms/{fid}",
        json={
            "settings": {
                "show_progress_bar": True,
                "show_navigation_arrows": True,
                "show_question_number": True,
                "confirm_button_text": "Continue",
                "hide_branding": True,
                "free_navigation": True,
                "closes_at": None,
                "max_responses": 1,
                "closed_message": "Sorry, all spots are taken.",
            }
        },
    )
    assert patch_res.status_code == 200
    saved_settings = patch_res.json()["settings"]
    assert saved_settings["hide_branding"] is True
    assert saved_settings["free_navigation"] is True
    assert saved_settings["max_responses"] == 1
    assert saved_settings["closed_message"] == "Sorry, all spots are taken."

    pub = client.post(f"/api/forms/{fid}/publish").json()
    slug = pub["slug"]

    # First respondent succeeds
    pub_get = client.get(f"/api/public/forms/{slug}")
    assert pub_get.status_code == 200
    assert pub_get.json()["settings"]["hide_branding"] is True
    assert pub_get.json()["settings"]["free_navigation"] is True

    started = client.post(
        f"/api/public/forms/{slug}/responses",
        json={"answers": [{"question_id": qid, "value": "First respondent"}]},
    )
    assert started.status_code == 201
    rid = started.json()["response_id"]
    assert client.post(f"/api/public/responses/{rid}/submit", json={"answers": []}).status_code == 200

    # Second respondent hits max_responses limit with custom closed_message
    blocked_get = client.get(f"/api/public/forms/{slug}")
    assert blocked_get.status_code == 403
    assert blocked_get.json()["detail"] == "Sorry, all spots are taken."

    blocked_start = client.post(
        f"/api/public/forms/{slug}/responses",
        json={"answers": [{"question_id": qid, "value": "Second respondent"}]},
    )
    assert blocked_start.status_code == 403

    # Raise max_responses and set a past closes_at date to verify close-date enforcement
    client.patch(
        f"/api/forms/{fid}",
        json={
            "settings": {
                "show_progress_bar": True,
                "show_navigation_arrows": True,
                "show_question_number": True,
                "confirm_button_text": "Continue",
                "hide_branding": False,
                "free_navigation": False,
                "closes_at": "2020-01-01T00:00:00Z",
                "max_responses": 100,
                "closed_message": "Registration deadline has passed.",
            }
        },
    )
    client.post(f"/api/forms/{fid}/publish")

    closed_get = client.get(f"/api/public/forms/{slug}")
    assert closed_get.status_code == 403
    assert closed_get.json()["detail"] == "Registration deadline has passed."


def test_results_summary_per_question_dropoff_includes_partial_answers(
    client: TestClient,
) -> None:
    created = client.post("/api/forms", json={"title": "Dropoff Survey"}).json()
    fid = created["id"]
    q1_id = created["questions"][0]["id"]
    q2_id = client.post(
        f"/api/forms/{fid}/questions",
        json={"type": "short_text", "title": "Role"},
    ).json()["id"]
    q3_id = client.post(
        f"/api/forms/{fid}/questions",
        json={"type": "email", "title": "Email"},
    ).json()["id"]

    slug = client.post(f"/api/forms/{fid}/publish").json()["slug"]

    # Response 1: answers all 3 and submits
    r1 = client.post(
        f"/api/public/forms/{slug}/responses",
        json={"answers": [{"question_id": q1_id, "value": "Alice"}]},
    ).json()["response_id"]
    assert (
        client.post(
            f"/api/public/responses/{r1}/submit",
            json={
                "answers": [
                    {"question_id": q2_id, "value": "Engineer"},
                    {"question_id": q3_id, "value": "alice@example.com"},
                ]
            },
        ).status_code
        == 200
    )

    # Response 2: partial (answers q1 and q2, drops off before q3)
    r2 = client.post(
        f"/api/public/forms/{slug}/responses",
        json={"answers": [{"question_id": q1_id, "value": "Bob"}]},
    ).json()["response_id"]
    assert (
        client.patch(
            f"/api/public/responses/{r2}/answers",
            json={"answers": [{"question_id": q2_id, "value": "Designer"}]},
        ).status_code
        == 200
    )

    # Response 3: partial (answers q1 only, drops off before q2)
    assert (
        client.post(
            f"/api/public/forms/{slug}/responses",
            json={"answers": [{"question_id": q1_id, "value": "Cara"}]},
        ).status_code
        == 201
    )

    summary = client.get(f"/api/forms/{fid}/results/summary").json()
    assert summary["starts"] == 3
    assert summary["submissions"] == 1
    by_qid = {q["question_id"]: q for q in summary["questions"]}
    assert by_qid[q1_id]["answered_count"] == 3
    assert by_qid[q1_id]["total_answers"] == 1
    assert by_qid[q2_id]["answered_count"] == 2
    assert by_qid[q2_id]["total_answers"] == 1
    assert by_qid[q3_id]["answered_count"] == 1
    assert by_qid[q3_id]["total_answers"] == 1


def test_logic_jumps_validation_snapshot_and_submit_skipping_required(
    client: TestClient,
) -> None:
    created = client.post("/api/forms", json={"title": "Branching Flow"}).json()
    fid = created["id"]
    q1 = client.patch(
        f"/api/forms/{fid}/questions/{created['questions'][0]['id']}",
        json={"type": "yes_no", "title": "Interested in Pro?", "required": True},
    ).json()
    q2 = client.post(
        f"/api/forms/{fid}/questions",
        json={"type": "short_text", "title": "Why not?", "required": True},
    ).json()
    q3 = client.post(
        f"/api/forms/{fid}/questions",
        json={"type": "email", "title": "Work email", "required": True},
    ).json()

    # Self-loop rejected
    self_loop = client.patch(
        f"/api/forms/{fid}/questions/{q1['id']}",
        json={
            "logic": [
                {
                    "id": "r-self",
                    "op": "equals",
                    "value": "yes",
                    "target_type": "question",
                    "target_question_id": q1["id"],
                }
            ]
        },
    )
    assert self_loop.status_code == 422

    # Backward jump rejected (q2 -> q1)
    backward = client.patch(
        f"/api/forms/{fid}/questions/{q2['id']}",
        json={
            "logic": [
                {
                    "id": "r-back",
                    "op": "contains",
                    "value": "price",
                    "target_type": "question",
                    "target_question_id": q1["id"],
                }
            ]
        },
    )
    assert backward.status_code == 422

    # Valid forward jump: q1 == "yes" -> q3 (skipping required q2), q2 == "skip" -> ending
    ok_q1 = client.patch(
        f"/api/forms/{fid}/questions/{q1['id']}",
        json={
            "logic": [
                {
                    "id": "r-yes",
                    "op": "equals",
                    "value": "yes",
                    "target_type": "question",
                    "target_question_id": q3["id"],
                }
            ]
        },
    )
    assert ok_q1.status_code == 200
    assert len(ok_q1.json()["logic"]) == 1

    ok_q2 = client.patch(
        f"/api/forms/{fid}/questions/{q2['id']}",
        json={
            "logic": [
                {
                    "id": "r-end",
                    "op": "contains",
                    "value": "nope",
                    "target_type": "ending",
                    "target_question_id": None,
                }
            ]
        },
    )
    assert ok_q2.status_code == 200

    # Reorder that would turn q1 -> q3 into a backward jump must be rejected
    bad_reorder = client.put(
        f"/api/forms/{fid}/questions/reorder",
        json={"question_ids": [q3["id"], q1["id"], q2["id"]]},
    )
    assert bad_reorder.status_code == 422

    # Publish & verify snapshot includes logic rules
    slug = client.post(f"/api/forms/{fid}/publish").json()["slug"]
    pub = client.get(f"/api/public/forms/{slug}").json()
    pub_q1 = next(q for q in pub["questions"] if q["id"] == q1["id"])
    assert pub_q1["logic"][0]["target_question_id"] == q3["id"]

    # Submit response where q1=True jumps to q3, skipping required q2 -> succeeds!
    r1 = client.post(
        f"/api/public/forms/{slug}/responses",
        json={"answers": [{"question_id": q1["id"], "value": True}]},
    ).json()["response_id"]
    sub1 = client.post(
        f"/api/public/responses/{r1}/submit",
        json={"answers": [{"question_id": q3["id"], "value": "pro@example.com"}]},
    )
    assert sub1.status_code == 200

    # Submit response where q1=False -> q2="nope thanks" jumps to ending, skipping required q3 -> succeeds!
    r2 = client.post(
        f"/api/public/forms/{slug}/responses",
        json={"answers": [{"question_id": q1["id"], "value": False}]},
    ).json()["response_id"]
    sub2 = client.post(
        f"/api/public/responses/{r2}/submit",
        json={"answers": [{"question_id": q2["id"], "value": "nope thanks"}]},
    )
    assert sub2.status_code == 200

    # Duplicate form remaps logic target IDs to the duplicated questions
    dup = client.post(f"/api/forms/{fid}/duplicate").json()
    dup_q1, dup_q3 = dup["questions"][0], dup["questions"][2]
    assert dup_q1["logic"][0]["target_question_id"] == dup_q3["id"]


def test_file_upload_validation_storage_download_and_csv(
    client: TestClient,
    anon_client: TestClient,
    monkeypatch,
    tmp_path: Path,
) -> None:
    monkeypatch.setattr(get_settings(), "upload_dir", str(tmp_path / "uploads"))

    created = client.post("/api/forms", json={"title": "Resume Intake"}).json()
    fid = created["id"]
    q_file = client.patch(
        f"/api/forms/{fid}/questions/{created['questions'][0]['id']}",
        json={
            "type": "file_upload",
            "title": "Upload your resume",
            "required": True,
            "settings": {"max_file_size_mb": 1, "allowed_extensions": ["pdf", "txt"]},
        },
    ).json()
    qid = q_file["id"]
    slug = client.post(f"/api/forms/{fid}/publish").json()["slug"]

    # Disallowed extension rejected
    bad_ext = anon_client.post(
        f"/api/public/forms/{slug}/upload?question_id={qid}",
        files={"file": ("malware.exe", b"MZ-bad", "application/octet-stream")},
    )
    assert bad_ext.status_code == 422

    # Empty file rejected
    empty_res = anon_client.post(
        f"/api/public/forms/{slug}/upload?question_id={qid}",
        files={"file": ("empty.pdf", b"", "application/pdf")},
    )
    assert empty_res.status_code == 422

    # Oversize file (> 1 MB) rejected
    big_res = anon_client.post(
        f"/api/public/forms/{slug}/upload?question_id={qid}",
        files={"file": ("huge.pdf", b"a" * (1024 * 1024 + 10), "application/pdf")},
    )
    assert big_res.status_code == 422

    # Valid upload with unsafe traversal filename is sanitized and stored inside upload_dir
    ok_upload = anon_client.post(
        f"/api/public/forms/{slug}/upload?question_id={qid}",
        files={"file": ("../../My Resume (2026)!.pdf", b"%PDF-1.4 sample", "application/pdf")},
    )
    assert ok_upload.status_code == 201, ok_upload.text
    meta = ok_upload.json()
    assert meta["filename"] == "My_Resume_2026_.pdf"
    assert meta["size_bytes"] == len(b"%PDF-1.4 sample")

    # Submit response with uploaded file metadata
    start = anon_client.post(
        f"/api/public/forms/{slug}/responses",
        json={"answers": [{"question_id": qid, "value": meta}]},
    )
    assert start.status_code == 201
    rid = start.json()["response_id"]
    assert anon_client.post(f"/api/public/responses/{rid}/submit", json={"answers": []}).status_code == 200

    # Unauthenticated download blocked
    assert (
        anon_client.get(f"/api/forms/{fid}/results/files/{meta['file_id']}").status_code == 401
    )

    # Owner download succeeds with safe filename & original bytes
    dl = client.get(f"/api/forms/{fid}/results/files/{meta['file_id']}")
    assert dl.status_code == 200
    assert dl.content == b"%PDF-1.4 sample"
    assert "My_Resume_2026_.pdf" in dl.headers.get("content-disposition", "")

    # CSV export includes safe filename
    csv_res = client.get(f"/api/forms/{fid}/results/export.csv")
    assert csv_res.status_code == 200
    assert "My_Resume_2026_.pdf" in csv_res.text
