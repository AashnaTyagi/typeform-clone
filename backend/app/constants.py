"""Shared application constants and single question-type registry."""

from typing import Any

APP_NAME = "TypeForm"

DEFAULT_USER_ID = "user-demo-creator"
DEFAULT_USER_NAME = "Demo Creator"
DEFAULT_USER_EMAIL = "creator@example.com"
DEFAULT_USER_DEMO_PASSWORD = "demo1234"

FREE_PLAN_NAME = "Free"
FREE_PLAN_RESPONSE_LIMIT = 35

QUESTION_TYPE_REGISTRY: dict[str, dict[str, Any]] = {
    "short_text": {
        "label": "Short Text",
        "group": "Text",
        "has_options": False,
        "default_title": "What is your answer?",
        "default_settings": {"max_chars": None, "placeholder": "Type your answer here..."},
    },
    "long_text": {
        "label": "Long Text",
        "group": "Text",
        "has_options": False,
        "default_title": "Tell us more...",
        "default_settings": {"max_chars": None, "placeholder": "Type your answer here..."},
    },
    "multiple_choice": {
        "label": "Multiple Choice",
        "group": "Choice",
        "has_options": True,
        "default_title": "Choose an option",
        "default_settings": {"allow_multiple": False},
        "default_options": ["Choice A", "Choice B", "Choice C"],
    },
    "dropdown": {
        "label": "Dropdown",
        "group": "Choice",
        "has_options": True,
        "default_title": "Select from the list",
        "default_settings": {},
        "default_options": ["Option 1", "Option 2", "Option 3"],
    },
    "email": {
        "label": "Email",
        "group": "Contact info",
        "has_options": False,
        "default_title": "What is your email address?",
        "default_settings": {"placeholder": "name@example.com"},
    },
    "number": {
        "label": "Number",
        "group": "Other",
        "has_options": False,
        "default_title": "Enter a number",
        "default_settings": {"min_value": None, "max_value": None, "placeholder": "Type your answer here..."},
    },
    "yes_no": {
        "label": "Yes/No",
        "group": "Choice",
        "has_options": False,
        "default_title": "Yes or No?",
        "default_settings": {},
    },
    "rating": {
        "label": "Rating",
        "group": "Rating",
        "has_options": False,
        "default_title": "How would you rate this?",
        "default_settings": {"rating_max": 5},
    },
    "file_upload": {
        "label": "File Upload",
        "group": "Other",
        "has_options": False,
        "default_title": "Upload a file",
        "default_settings": {
            "max_file_size_mb": 10,
            "allowed_extensions": ["pdf", "png", "jpg", "jpeg", "doc", "docx", "txt"],
        },
    },
}

VALID_QUESTION_TYPES = frozenset(QUESTION_TYPE_REGISTRY.keys())
VALID_FORM_STATUSES = frozenset({"draft", "published"})

DEFAULT_THEME: dict[str, Any] = {
    "bg_color": "#FFFFFF",
    "text_color": "#2A222B",
    "accent_color": "#3C323E",
    "button_color": "#3C323E",
    "button_text_color": "#FFFFFF",
    "font_family": "Inter",
}

DEFAULT_WELCOME_SCREEN: dict[str, Any] = {
    "enabled": False,
    "title": "Welcome",
    "description": "Please take a moment to fill out this form.",
    "button_text": "Get started",
}

DEFAULT_THANKYOU_SCREEN: dict[str, Any] = {
    "title": "Thank you for your response!",
    "description": "We appreciate you taking the time to complete this form.",
    "button_text": "Submit another response",
    "show_button": True,
}

DEFAULT_FORM_SETTINGS: dict[str, Any] = {
    "show_progress_bar": True,
    "show_navigation_arrows": True,
    "show_question_number": True,
    "confirm_button_text": "OK",
    "hide_branding": False,
    "free_navigation": False,
    "closes_at": None,
    "max_responses": None,
    "closed_message": None,
}
