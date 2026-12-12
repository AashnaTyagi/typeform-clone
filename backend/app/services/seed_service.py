"""Idempotent database seed service for demo creator, 3 forms, and sample responses."""

from datetime import datetime, timedelta, timezone
import random
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.constants import (
    DEFAULT_FORM_SETTINGS,
    DEFAULT_THANKYOU_SCREEN,
    DEFAULT_THEME,
    DEFAULT_WELCOME_SCREEN,
)
from app.models import Answer, AppMeta, Form, Question, QuestionOption, Response
from app.services.form_service import _build_snapshot, ensure_default_user


def _seed_form_with_questions(
    db: Session,
    *,
    user_id: str,
    title: str,
    slug: str,
    welcome: dict[str, Any],
    thankyou: dict[str, Any],
    theme: dict[str, Any],
    questions_spec: list[dict[str, Any]],
    publish: bool,
    views: int,
    created_offset_days: int,
) -> tuple[Form, list[Question], dict[str, list[QuestionOption]]]:
    now = datetime.now(timezone.utc)
    created_at = now - timedelta(days=created_offset_days)

    form = Form(
        user_id=user_id,
        title=title,
        slug=slug,
        status="draft",
        theme=theme,
        welcome_screen=welcome,
        thankyou=thankyou,
        settings=dict(DEFAULT_FORM_SETTINGS),
        views=views,
        created_at=created_at,
        updated_at=created_at + timedelta(hours=2),
    )
    db.add(form)
    db.flush()

    created_questions: list[Question] = []
    options_by_qid: dict[str, list[QuestionOption]] = {}

    for pos, spec in enumerate(questions_spec):
        q = Question(
            form_id=form.id,
            type=spec["type"],
            title=spec["title"],
            description=spec.get("description"),
            required=bool(spec.get("required", False)),
            position=pos,
            settings=dict(spec.get("settings") or {}),
        )
        db.add(q)
        db.flush()
        created_questions.append(q)

        q_opts: list[QuestionOption] = []
        for opt_pos, label in enumerate(spec.get("options") or []):
            opt = QuestionOption(question_id=q.id, label=label, position=opt_pos)
            db.add(opt)
            db.flush()
            q_opts.append(opt)
        options_by_qid[q.id] = q_opts

    if publish:
        db.refresh(form)
        for q in created_questions:
            db.refresh(q)
        form.published_snapshot = _build_snapshot(form)
        form.status = "published"
        form.published_at = created_at + timedelta(hours=2)

    return form, created_questions, options_by_qid


SEED_MARKER_KEY = "initial_seed_completed"


def seed_database_if_empty(db: Session) -> bool:
    """Populate initial demo forms and responses only on first start."""
    already_seeded = db.get(AppMeta, SEED_MARKER_KEY)
    if already_seeded is not None:
        return False

    user = ensure_default_user(db)
    has_forms = db.scalar(select(Form.id).limit(1)) is not None
    if has_forms:
        db.add(AppMeta(key=SEED_MARKER_KEY, value="true"))
        db.commit()
        return False

    rng = random.Random(42)
    now = datetime.now(timezone.utc)

    # 1. Published: Event Registration
    event_form, event_qs, event_opts = _seed_form_with_questions(
        db,
        user_id=user.id,
        title="Annual Tech Summit Registration",
        slug="event-registration",
        welcome={
            "enabled": True,
            "title": "Register for the Annual Tech Summit",
            "description": "Reserve your seat and choose the tracks you are most excited about.",
            "button_text": "Get started",
        },
        thankyou={
            "title": "You are registered!",
            "description": "We sent a confirmation summary to your inbox. See you at the summit.",
            "button_text": "Register someone else",
            "show_button": True,
        },
        theme=dict(DEFAULT_THEME),
        questions_spec=[
            {
                "type": "short_text",
                "title": "What is your full name?",
                "description": "We will print this on your attendee badge.",
                "required": True,
                "settings": {"max_chars": 80, "placeholder": "Type your name..."},
            },
            {
                "type": "email",
                "title": "Where should we send your ticket?",
                "description": "Use your preferred work or personal email.",
                "required": True,
                "settings": {"placeholder": "name@example.com"},
            },
            {
                "type": "dropdown",
                "title": "Which role best describes you?",
                "description": None,
                "required": True,
                "options": [
                    "Software Engineer",
                    "Product Manager",
                    "UX Designer",
                    "Engineering Manager",
                    "Student / Researcher",
                ],
            },
            {
                "type": "multiple_choice",
                "title": "Which workshop track will you attend?",
                "description": "Select your primary session.",
                "required": True,
                "settings": {"allow_multiple": False},
                "options": [
                    "Distributed Systems",
                    "Frontend Architecture",
                    "Applied Machine Learning",
                    "Developer Tooling",
                ],
            },
            {
                "type": "number",
                "title": "How many years of experience do you have?",
                "description": "Enter 0 if you are just getting started.",
                "required": False,
                "settings": {"min_value": 0, "max_value": 50},
            },
            {
                "type": "yes_no",
                "title": "Will you join the evening networking mixer?",
                "description": "Light refreshments are included.",
                "required": True,
            },
        ],
        publish=True,
        views=48,
        created_offset_days=6,
    )

    sample_names = [
        ("Jordan Lee", "jordan.lee@example.com"),
        ("Priya Nair", "priya.nair@example.com"),
        ("Sam Rivera", "sam.rivera@example.com"),
        ("Elena Novak", "elena.novak@example.com"),
        ("Marcus Chen", "marcus.chen@example.com"),
        ("Tessa Brooks", "tessa.brooks@example.com"),
        ("Dev Patel", "dev.patel@example.com"),
        ("Hannah Kim", "hannah.kim@example.com"),
        ("Lucas Meyer", "lucas.meyer@example.com"),
        ("Nadia Okafor", "nadia.okafor@example.com"),
        ("Owen Gallagher", "owen.gallagher@example.com"),
        ("Chloe Bennett", "chloe.bennett@example.com"),
        ("Tariq Hassan", "tariq.hassan@example.com"),
        ("Sofia Alvarez", "sofia.alvarez@example.com"),
        ("Liam Foster", "liam.foster@example.com"),
        ("Maya Lin", "maya.lin@example.com"),
        ("Noah Takahashi", "noah.takahashi@example.com"),
        ("Clara Lindqvist", "clara.lindqvist@example.com"),
    ]

    for idx, (full_name, email_addr) in enumerate(sample_names):
        started = now - timedelta(days=5, hours=idx * 3)
        duration = rng.randint(42, 165)
        submitted = started + timedelta(seconds=duration) if idx < 16 else None

        resp = Response(form_id=event_form.id, started_at=started, submitted_at=submitted)
        db.add(resp)
        db.flush()

        role_opts = event_opts[event_qs[2].id]
        track_opts = event_opts[event_qs[3].id]

        db.add(Answer(response_id=resp.id, question_id=event_qs[0].id, value=full_name, updated_at=started))
        db.add(Answer(response_id=resp.id, question_id=event_qs[1].id, value=email_addr, updated_at=started))
        if submitted is not None:
            db.add(Answer(response_id=resp.id, question_id=event_qs[2].id, value=rng.choice(role_opts).id, updated_at=submitted))
            db.add(Answer(response_id=resp.id, question_id=event_qs[3].id, value=rng.choice(track_opts).id, updated_at=submitted))
            db.add(Answer(response_id=resp.id, question_id=event_qs[4].id, value=rng.randint(1, 12), updated_at=submitted))
            db.add(Answer(response_id=resp.id, question_id=event_qs[5].id, value=rng.choice([True, False]), updated_at=submitted))

    # 2. Published: Product Feedback Survey
    feedback_form, feedback_qs, feedback_opts = _seed_form_with_questions(
        db,
        user_id=user.id,
        title="Product Experience Feedback",
        slug="product-feedback",
        welcome={
            "enabled": True,
            "title": "Help us improve your workspace",
            "description": "Takes under 2 minutes. Every response is read by our product team.",
            "button_text": "Start survey",
        },
        thankyou={
            "title": "Thanks for sharing your feedback!",
            "description": "Your input directly shapes what we build next.",
            "button_text": "Back to start",
            "show_button": True,
        },
        theme={
            **DEFAULT_THEME,
            "accent_color": "#177767",
            "button_color": "#3C323E",
        },
        questions_spec=[
            {
                "type": "rating",
                "title": "Overall, how satisfied are you with the product?",
                "description": "1 is very dissatisfied, 5 is delighted.",
                "required": True,
                "settings": {"rating_max": 5},
            },
            {
                "type": "multiple_choice",
                "title": "Which features do you rely on most?",
                "description": "Choose all that apply.",
                "required": True,
                "settings": {"allow_multiple": True},
                "options": [
                    "Drag-and-drop builder",
                    "Live preview",
                    "Keyboard respondent flow",
                    "Results analytics",
                    "CSV exports",
                ],
            },
            {
                "type": "yes_no",
                "title": "Would you recommend this tool to a teammate?",
                "description": None,
                "required": True,
            },
            {
                "type": "short_text",
                "title": "What is your team size or department?",
                "description": None,
                "required": False,
                "settings": {"max_chars": 60},
            },
            {
                "type": "long_text",
                "title": "What one improvement would save you the most time?",
                "description": "Feel free to share specifics or examples.",
                "required": True,
                "settings": {"max_chars": 500},
            },
            {
                "type": "email",
                "title": "Optional: leave your email for follow-up research",
                "description": "We will never spam you.",
                "required": False,
            },
        ],
        publish=True,
        views=41,
        created_offset_days=4,
    )

    feedback_comments = [
        "Faster bulk option paste in the multiple choice editor would be huge.",
        "Love the keyboard shortcuts — Tab and Enter flow feels super snappy.",
        "More preset color palettes in the theme drawer would help our brand team.",
        "Adding keyboard shortcuts cheatsheet in the share screen would help respondents.",
        "CSV export worked cleanly with Excel right out of the box.",
        "Mobile preview toggle in the builder saved me from shipping a long title.",
        "Would enjoy custom fonts beyond the default set in future updates.",
        "The single-question transition makes surveys feel much less overwhelming.",
        "Filtering responses by date range in Results would be helpful.",
        "Having soft-deleted questions keep old answers readable is super thoughtful.",
        "Dropdown search makes long country or role lists effortless.",
        "Great defaults on the Thank-You screen.",
        "Would love webhook support when that ships!",
        "Clean UI with very little visual clutter.",
        "Rating keyboard number keys worked nicely.",
        "Everything feels responsive on mobile.",
    ]
    departments = ["Engineering", "Product", "Design", "Operations", "Marketing", "Customer Success"]

    for idx in range(18):
        started = now - timedelta(days=3, hours=idx * 2)
        duration = rng.randint(35, 190)
        submitted = started + timedelta(seconds=duration) if idx < 16 else None

        resp = Response(form_id=feedback_form.id, started_at=started, submitted_at=submitted)
        db.add(resp)
        db.flush()

        rating_val = rng.choices([2, 3, 4, 5], weights=[1, 2, 5, 8])[0]
        db.add(Answer(response_id=resp.id, question_id=feedback_qs[0].id, value=rating_val, updated_at=started))

        feat_opts = feedback_opts[feedback_qs[1].id]
        chosen_feats = [o.id for o in rng.sample(feat_opts, k=rng.randint(1, 3))]
        db.add(Answer(response_id=resp.id, question_id=feedback_qs[1].id, value=chosen_feats, updated_at=started))

        if submitted is not None:
            db.add(Answer(response_id=resp.id, question_id=feedback_qs[2].id, value=rating_val >= 4, updated_at=submitted))
            db.add(Answer(response_id=resp.id, question_id=feedback_qs[3].id, value=rng.choice(departments), updated_at=submitted))
            db.add(Answer(response_id=resp.id, question_id=feedback_qs[4].id, value=feedback_comments[idx % len(feedback_comments)], updated_at=submitted))
            if idx % 2 == 0:
                db.add(Answer(response_id=resp.id, question_id=feedback_qs[5].id, value=f"respondent{idx + 1}@example.com", updated_at=submitted))

    # 3. Draft: Customer Onboarding Intake
    _seed_form_with_questions(
        db,
        user_id=user.id,
        title="Customer Onboarding Intake",
        slug="customer-onboarding-draft",
        welcome=dict(DEFAULT_WELCOME_SCREEN),
        thankyou=dict(DEFAULT_THANKYOU_SCREEN),
        theme=dict(DEFAULT_THEME),
        questions_spec=[
            {
                "type": "short_text",
                "title": "What is your company name?",
                "required": True,
            },
            {
                "type": "dropdown",
                "title": "What is your primary goal for the first 30 days?",
                "required": True,
                "options": ["Launch first survey", "Migrate existing forms", "Automate reporting"],
            },
            {
                "type": "rating",
                "title": "How urgent is your launch timeline?",
                "required": False,
                "settings": {"rating_max": 5},
            },
            {
                "type": "long_text",
                "title": "Share any setup requirements or team notes",
                "required": False,
            },
        ],
        publish=False,
        views=0,
        created_offset_days=1,
    )

    db.add(AppMeta(key=SEED_MARKER_KEY, value="true"))
    db.commit()
    return True
