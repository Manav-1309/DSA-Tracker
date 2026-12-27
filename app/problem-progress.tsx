import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
import { CheckboxInput } from "@astryxdesign/core/CheckboxInput";
import { Switch } from "@astryxdesign/core/Switch";
import { TextArea } from "@astryxdesign/core/TextArea";
import { FiFileText } from "react-icons/fi";
import { maxNoteLength, type Progress, type ProgressChange } from "@/lib/progress";

type Props = {
  title: string;
  progress: Progress;
  draft: string | undefined;
  pending: ProgressChange["field"] | undefined;
  noteSaved: boolean;
  onEdit: (value: string) => void;
  onSave: (change: ProgressChange) => void;
};

export function ProblemProgress({ title, progress, draft, pending, noteSaved, onEdit, onSave }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const note = draft ?? progress.my_note;
  const noteTooLong = [...note].length > maxNoteLength;
  const isDirty = note !== progress.my_note;
  const hasNote = Boolean(progress.my_note);
  const noteId = `note-${progress.problem_id}`;

  return (
    <>
      <section className="problem-actions" aria-label={`Progress for ${title}`}>
        <CheckboxInput label="Solved" size="sm" value={progress.solved} isDisabled={Boolean(pending)}
          onChange={(value) => onSave({ field: "solved", value })} />
        <Switch label="Revise later" size="sm" value={progress.revise} isDisabled={Boolean(pending)}
          onChange={(value) => onSave({ field: "revise", value })} />
        <Button label={hasNote ? "Edit note" : "Add note"} variant="ghost" size="sm"
          icon={<FiFileText aria-hidden="true" />} aria-expanded={isOpen} aria-controls={noteId}
          onClick={() => setIsOpen((open) => !open)} />
      </section>
      <section className="note-editor" id={noteId} hidden={!isOpen}>
        {isOpen && (
          <>
            <TextArea label={`My note for ${title}`} placeholder="Approach, time and space complexity"
              width="100%" value={note} onChange={onEdit} />
            <footer className="note-footer">
              <Button label="Save note" variant="secondary" size="sm" isLoading={pending === "my_note"}
                isDisabled={Boolean(pending) || !isDirty || noteTooLong}
                onClick={() => onSave({ field: "my_note", value: note })} />
              <p role="status">
                {noteTooLong ? "Use 5,000 characters or fewer." : pending === "my_note" ? "Saving" :
                  isDirty ? "Unsaved changes" : hasNote || noteSaved ? "Saved" : ""}
              </p>
            </footer>
          </>
        )}
      </section>
    </>
  );
}
