"""Phase 1 backend API, schema, validation, and integrity test suite."""

from fastapi.testclient import TestClient
from sqlalchemy import text
from sqlalchemy.orm import Session, sessionmaker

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
