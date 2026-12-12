"use client";

import React from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  ArrowRight,
  Copy,
  Flag,
  GripVertical,
  PanelTop,
  Plus,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { getQuestionDefinition } from "@/lib/question-registry";
import type { Question, ThankYouConfig, WelcomeScreenConfig } from "@/lib/types";

export type SelectedBlock =
  | { kind: "welcome" }
  | { kind: "question"; id: string }
  | { kind: "ending" };

interface PagesSidebarProps {
  questions: Question[];
  welcomeScreen: WelcomeScreenConfig;
  thankyou: ThankYouConfig;
  selectedBlock: SelectedBlock;
  onSelectBlock: (block: SelectedBlock) => void;
  onOpenAddContent: () => void;
  onReorderQuestions: (nextOrderIds: string[]) => void;
  onDuplicateQuestion: (question: Question) => void;
  onDeleteQuestion: (questionId: string) => void;
}

export function PagesSidebar({
  questions,
  welcomeScreen,
  thankyou,
  selectedBlock,
  onSelectBlock,
  onOpenAddContent,
  onReorderQuestions,
  onDuplicateQuestion,
  onDeleteQuestion,
}: PagesSidebarProps): React.ReactElement {
  const { comingSoon } = useToast();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = questions.findIndex((q) => q.id === active.id);
    const newIndex = questions.findIndex((q) => q.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const reordered = arrayMove(questions, oldIndex, newIndex);
    onReorderQuestions(reordered.map((q) => q.id));
  };

  return (
    <aside className="w-full lg:w-[272px] shrink-0 bg-appBg p-3 flex flex-col gap-3 lg:h-[calc(100vh-105px)] lg:overflow-hidden">
      {/* Pages Card */}
      <div className="flex-1 min-h-0 rounded-card border border-borderSubtle bg-surface shadow-soft flex flex-col overflow-hidden">
        <div className="px-3.5 py-2.5 border-b border-borderSubtle flex items-center justify-between">
          <span className="text-[13px] font-semibold text-ink">Pages</span>
          <button
            type="button"
            onClick={onOpenAddContent}
            aria-label="Add question"
            className="h-6 w-6 rounded-control text-ink-muted hover:text-ink hover:bg-appBg inline-flex items-center justify-center transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2.5 space-y-1.5">
          {/* Welcome Screen */}
          <button
            type="button"
            onClick={() => onSelectBlock({ kind: "welcome" })}
            className={`w-full rounded-control px-2.5 py-2 text-left flex items-center gap-2.5 border transition-colors ${
              selectedBlock.kind === "welcome"
                ? "border-ink bg-appBg/90"
                : "border-transparent hover:bg-appBg/60"
            }`}
          >
            <span className="h-6 w-9 rounded-[5px] bg-[#EAE7EC] dark:bg-appBg text-ink-muted inline-flex items-center justify-center shrink-0">
              <PanelTop className="h-3.5 w-3.5" />
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-[12px] font-medium text-ink truncate">
                {welcomeScreen.title || "Welcome screen"}
              </span>
              {!welcomeScreen.enabled ? (
                <span className="block text-[10px] text-ink-subtle">Hidden</span>
              ) : null}
            </span>
          </button>

          {/* Sortable Questions */}
          {questions.length === 0 ? (
            <div className="rounded-control border border-dashed border-borderSubtle p-3 text-center text-[12px] text-ink-muted">
              No questions yet.
            </div>
          ) : (
            <DndContext
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext
                items={questions.map((q) => q.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-1">
                  {questions.map((question, idx) => (
                    <SortableQuestionRow
                      key={question.id}
                      question={question}
                      index={idx}
                      selected={
                        selectedBlock.kind === "question" &&
                        selectedBlock.id === question.id
                      }
                      onSelect={() => onSelectBlock({ kind: "question", id: question.id })}
                      onDuplicate={() => onDuplicateQuestion(question)}
                      onDelete={() => onDeleteQuestion(question.id)}
                    />
                  ))}
                </div>
              </SortableContext>
            </DndContext>
          )}

          {/* Add content button inside Pages */}
          <button
            type="button"
            onClick={onOpenAddContent}
            className="w-full mt-1 rounded-control border border-borderSubtle bg-surface hover:bg-appBg px-3 py-2 text-[12px] font-medium text-ink inline-flex items-center justify-center gap-1.5 transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            Add content
          </button>
        </div>

        {/* Branching Coming Soon card */}
        <div className="p-2.5 border-t border-borderSubtle">
          <button
            type="button"
            onClick={() => comingSoon("Personalize with branching")}
            className="w-full rounded-control border border-borderSubtle bg-appBg/60 hover:bg-appBg px-3 py-2 flex items-center justify-between gap-2 text-left transition-colors"
          >
            <span className="inline-flex items-center gap-2 text-[12px] font-medium text-ink">
              <Sparkles className="h-3.5 w-3.5 text-ink-muted shrink-0" />
              <span>Personalize with branching</span>
            </span>
            <ArrowRight className="h-3.5 w-3.5 text-ink-muted shrink-0" />
          </button>
        </div>
      </div>

      {/* Pinned Endings Card */}
      <div className="rounded-card border border-borderSubtle bg-surface shadow-soft p-2.5">
        <div className="px-1 pb-2 flex items-center justify-between">
          <span className="text-[13px] font-semibold text-ink">Endings</span>
          <button
            type="button"
            onClick={() => comingSoon("Multiple ending screens")}
            aria-label="Add ending"
            className="h-6 w-6 rounded-control border border-borderSubtle text-ink-muted hover:text-ink hover:bg-appBg inline-flex items-center justify-center transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => onSelectBlock({ kind: "ending" })}
          className={`w-full rounded-control px-2.5 py-2 text-left flex items-center gap-2.5 border transition-colors ${
            selectedBlock.kind === "ending"
              ? "border-ink bg-appBg/90"
              : "border-transparent hover:bg-appBg/60"
          }`}
        >
          <span className="h-6 px-2 rounded-[5px] bg-[#EAE7EC] dark:bg-appBg text-ink text-[11px] font-semibold inline-flex items-center gap-1 shrink-0">
            <Flag className="h-3 w-3" />
            A
          </span>
          <span className="flex-1 min-w-0 text-[12px] font-medium text-ink truncate">
            {thankyou.title || "Thank you screen"}
          </span>
        </button>
      </div>
    </aside>
  );
}

interface SortableQuestionRowProps {
  question: Question;
  index: number;
  selected: boolean;
  onSelect: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}

function SortableQuestionRow({
  question,
  index,
  selected,
  onSelect,
  onDuplicate,
  onDelete,
}: SortableQuestionRowProps): React.ReactElement {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: question.id });

  const def = getQuestionDefinition(question.type);
  const Icon = def.icon;

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group rounded-control border px-1.5 py-2 flex items-center gap-1.5 transition-colors ${
        isDragging
          ? "opacity-75 shadow-card border-primary bg-surface z-20"
          : selected
            ? "border-ink bg-appBg/90"
            : "border-transparent hover:border-borderSubtle hover:bg-appBg/50"
      }`}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Reorder question ${index + 1}`}
        className="p-0.5 text-ink-subtle hover:text-ink cursor-grab active:cursor-grabbing shrink-0 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
      >
        <GripVertical className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        onClick={onSelect}
        className="flex-1 min-w-0 flex items-center gap-2 text-left"
      >
        <span
          className="h-6 px-1.5 rounded-[5px] inline-flex items-center gap-1 text-[11px] font-semibold shrink-0"
          style={{ backgroundColor: def.badgeBg, color: def.badgeText }}
        >
          <Icon className="h-3 w-3" />
          <span className="tabular-nums">{index + 1}</span>
        </span>
        <span className="text-[12px] font-medium text-ink truncate">
          {question.title}
        </span>
      </button>

      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity shrink-0">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDuplicate();
          }}
          aria-label={`Duplicate question ${index + 1}`}
          title="Duplicate"
          className="p-1 rounded text-ink-muted hover:text-ink hover:bg-surface transition-colors"
        >
          <Copy className="h-3 w-3" />
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          aria-label={`Delete question ${index + 1}`}
          title="Delete"
          className="p-1 rounded text-ink-muted hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
        >
          <Trash2 className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
