"""Logic jump validation and deterministic branching evaluator."""

from typing import Any

from fastapi import HTTPException, status

from app.schemas.question import LogicRuleSchema


def validate_logic_rules(
    rules: list[LogicRuleSchema] | list[dict[str, Any]],
    source_qid: str,
    positions_by_qid: dict[str, int],
) -> list[dict[str, Any]]:
    """Validate that logic rules only jump forward to existing questions or to an ending."""
    if source_qid not in positions_by_qid:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Source question not found on this form.",
        )

    source_pos = positions_by_qid[source_qid]
    normalized: list[dict[str, Any]] = []

    for raw_rule in rules:
        rule = raw_rule if isinstance(raw_rule, LogicRuleSchema) else LogicRuleSchema(**raw_rule)
        if rule.target_type == "ending":
            normalized.append(
                {
                    "id": rule.id,
                    "op": rule.op,
                    "value": rule.value,
                    "target_type": "ending",
                    "target_question_id": None,
                }
            )
            continue

        target_qid = rule.target_question_id
        if not target_qid or target_qid not in positions_by_qid:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Logic jump target question does not exist on this form.",
            )
        if target_qid == source_qid:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Logic jump cannot target the same question (loops are not allowed).",
            )
        if positions_by_qid[target_qid] <= source_pos:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Logic jump must point to a later question (backward jumps are not allowed).",
            )

        normalized.append(
            {
                "id": rule.id,
                "op": rule.op,
                "value": rule.value,
                "target_type": "question",
                "target_question_id": target_qid,
            }
        )

    return normalized


def evaluate_rule_matches(
    question: dict[str, Any],
    raw_value: Any,
    rule: dict[str, Any],
) -> bool:
    """Evaluate a single logic rule against a question's answer value."""
    op = rule.get("op")
    rule_val = str(rule.get("value") or "").strip().lower()
    q_type = question.get("type")

    if q_type in ("multiple_choice", "dropdown"):
        if raw_value is None:
            selected_ids: list[str] = []
        elif isinstance(raw_value, list):
            selected_ids = [str(item) for item in raw_value if item is not None]
        else:
            selected_ids = [str(raw_value)]

        opt_map = {
            str(opt.get("id")): str(opt.get("label") or "").strip().lower()
            for opt in (question.get("options") or [])
        }
        candidates = [(oid.strip().lower(), opt_map.get(oid, "")) for oid in selected_ids]

        if op == "equals":
            return any(rule_val in (oid, lbl) for oid, lbl in candidates) if rule_val else len(candidates) == 0
        if op == "not_equals":
            return not any(rule_val in (oid, lbl) for oid, lbl in candidates)
        if op == "contains":
            return bool(rule_val) and any(rule_val in lbl or rule_val in oid for oid, lbl in candidates)
        return False

    if q_type == "yes_no":
        if raw_value is None:
            val_str = ""
        elif isinstance(raw_value, bool):
            val_str = "yes" if raw_value else "no"
        else:
            lowered = str(raw_value).strip().lower()
            if lowered in ("yes", "true", "y", "1"):
                val_str = "yes"
            elif lowered in ("no", "false", "n", "0"):
                val_str = "no"
            else:
                val_str = lowered
    elif isinstance(raw_value, dict):
        val_str = str(raw_value.get("filename") or "").strip().lower()
    elif raw_value is None:
        val_str = ""
    else:
        val_str = str(raw_value).strip().lower()

    if op == "equals":
        return val_str == rule_val
    if op == "not_equals":
        return val_str != rule_val
    if op == "contains":
        return bool(rule_val) and rule_val in val_str
    return False


def evaluate_next_question_index(
    questions: list[dict[str, Any]],
    current_idx: int,
    raw_value: Any,
) -> int | None:
    """Return the next question index after current_idx, or None to jump to ending."""
    if current_idx < 0 or current_idx >= len(questions):
        return None

    question = questions[current_idx]
    rules = question.get("logic") or []
    id_to_idx = {str(q.get("id")): idx for idx, q in enumerate(questions)}

    for rule in rules:
        if evaluate_rule_matches(question, raw_value, rule):
            if rule.get("target_type") == "ending":
                return None
            target_qid = rule.get("target_question_id")
            if target_qid and str(target_qid) in id_to_idx:
                target_idx = id_to_idx[str(target_qid)]
                if target_idx > current_idx:
                    return target_idx

    nxt = current_idx + 1
    return nxt if nxt < len(questions) else None


def compute_visited_question_indices(
    questions: list[dict[str, Any]],
    answers_by_qid: dict[str, Any],
) -> list[int]:
    """Trace the active path through questions given current answers (loop-safe)."""
    if not questions:
        return []
    visited: list[int] = []
    seen: set[int] = set()
    idx: int | None = 0
    while idx is not None and 0 <= idx < len(questions) and idx not in seen:
        seen.add(idx)
        visited.append(idx)
        qid = str(questions[idx]["id"])
        idx = evaluate_next_question_index(questions, idx, answers_by_qid.get(qid))
    return visited
