import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Download,
  FolderKanban,
  ImagePlus,
  Maximize2,
  Minimize2,
  Shapes,
  SmilePlus,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { Button, ListBox, Popover, Select, toast } from '@heroui/react';
import { AppTag } from '@/components/shared/AppTag';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { EmptyState } from '@/components/shared/EmptyState';
import { ErrorState } from '@/components/shared/ErrorState';
import { RelativeTime } from '@/components/shared/RelativeTime';
import { RichTextEditor } from '@/components/shared/rich-text/RichTextEditor';
import { SkeletonList } from '@/components/shared/SkeletonList';
import { TagInput } from '@/components/shared/TagInput';
import { useAreas } from '@/features/areas/queries';
import { AttachmentsPanel } from '@/features/attachments/AttachmentsPanel';
import { useProjects } from '@/features/projects/queries';
import { cn } from '@/lib/cn';
import { markdownFileName, noteToMarkdown } from '@/lib/markdown';
import { cleanHtml, stripHtml } from '@/lib/text';
import { useUiStore } from '@/stores/ui-store';
import type { Note } from '@/types';
import { useCreateNote, useDeleteNote, useNote, useUpdateNote } from '../queries';
import {
  NOTE_COVERS,
  NOTE_ICONS,
  getNoteAppearance,
  setNoteAppearance,
  type NoteAppearance,
  type NoteCoverId,
} from './note-appearance';

type Snapshot = {
  title: string;
  tags: string[];
  projectId: string;
  areaId: string;
  html: string;
  updatedAt: string;
};

const EMPTY_SNAPSHOT: Snapshot = {
  title: '',
  tags: [],
  projectId: 'none',
  areaId: 'none',
  html: '',
  updatedAt: '',
};

const AUTOSAVE_MS = 900;

/**
 * React Router remounts the page when `/knowledge/new` becomes
 * `/knowledge/:id` (AppShell keys the page wrapper by pathname). Remember the
 * note whose editor should take focus back after that one remount so the
 * first autosave does not interrupt typing.
 */
let resumeFocusNoteId: string | null = null;

function snapshotFrom(note: Note): Snapshot {
  return {
    title: note.title,
    tags: note.tags,
    projectId: note.projectId ?? 'none',
    areaId: note.areaId ?? 'none',
    html: cleanHtml(note.content),
    updatedAt: note.updatedAt,
  };
}

export function NoteEditorPage() {
  const { noteId } = useParams();
  const isNew = !noteId;
  const navigate = useNavigate();

  const noteQuery = useNote(noteId);
  const { data: projects } = useProjects();
  const { data: areas } = useAreas();
  const createNote = useCreateNote();
  const updateNote = useUpdateNote();
  const deleteNote = useDeleteNote();

  const [snapshot, setSnapshot] = useState<Snapshot>(EMPTY_SNAPSHOT);
  const [loadedNoteId, setLoadedNoteId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(noteId ?? null);
  const savedIdRef = useRef<string | null>(noteId ?? null);

  const [title, setTitle] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [projectId, setProjectId] = useState('none');
  const [areaId, setAreaId] = useState('none');
  const [html, setHtml] = useState('');
  const [appearance, setAppearance] = useState<NoteAppearance>(() => getNoteAppearance(noteId));
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);

  const titleRef = useRef<HTMLTextAreaElement>(null);
  const mountedRef = useRef(true);
  const deletingRef = useRef(false);
  const saveCountRef = useRef(0);
  const saveChainRef = useRef<Promise<void>>(Promise.resolve());
  const saveImplRef = useRef<(silent: boolean) => Promise<void>>(async () => {});

  const isFocusMode = useUiStore((state) => state.isNoteFocusMode);
  const setNoteFocusMode = useUiStore((state) => state.setNoteFocusMode);

  const normalizedTitle = title.trim();
  const normalizedHtml = cleanHtml(html);
  const dirty =
    normalizedTitle !== snapshot.title ||
    normalizedHtml !== snapshot.html ||
    projectId !== snapshot.projectId ||
    areaId !== snapshot.areaId ||
    tags.join('\u0000') !== snapshot.tags.join('\u0000');
  const dirtyRef = useRef(dirty);

  useEffect(() => {
    dirtyRef.current = dirty;
  }, [dirty]);

  useEffect(() => {
    setAppearance(getNoteAppearance(savedId ?? noteId));
  }, [savedId, noteId]);

  useEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [title]);

  useEffect(() => {
    const note = noteQuery.data;
    if (!note) return;

    const same = loadedNoteId === note.id;
    if (same) {
      if (dirty) return;
      if (snapshot.updatedAt === note.updatedAt) return;
    }

    const next = snapshotFrom(note);
    setSnapshot(next);
    setTitle(next.title);
    setTags(next.tags);
    setProjectId(next.projectId);
    setAreaId(next.areaId);
    setHtml(next.html);
    setLoadedNoteId(note.id);
    setSavedId(note.id);
    savedIdRef.current = note.id;
  }, [noteQuery.data, loadedNoteId, dirty, snapshot.updatedAt]);

  useEffect(() => {
    if (!isNew) return;
    setSnapshot(EMPTY_SNAPSHOT);
    setTitle('');
    setTags([]);
    setProjectId('none');
    setAreaId('none');
    setHtml('');
    setAppearance({});
    setLoadedNoteId(null);
    setSavedId(null);
    savedIdRef.current = null;
  }, [isNew]);

  saveImplRef.current = async (silent: boolean) => {
    if (deletingRef.current) return;
    const hasContent =
      normalizedTitle.length > 0 || normalizedHtml.length > 0 || tags.length > 0;
    if (!savedIdRef.current && !hasContent) return;
    if (savedIdRef.current && !dirtyRef.current) return;

    const effectiveTitle = normalizedTitle || 'Untitled note';

    if (!savedIdRef.current) {
      const created = await createNote.mutateAsync({
        input: {
          title: effectiveTitle,
          content: normalizedHtml,
          tags,
          projectId: projectId === 'none' ? undefined : projectId,
          areaId: projectId !== 'none' || areaId === 'none' ? undefined : areaId,
        },
        silent,
      });

      if (appearance.icon || appearance.cover) {
        setNoteAppearance(created.id, appearance);
      }

      savedIdRef.current = created.id;
      if (!mountedRef.current) return;

      const next = snapshotFrom(created);
      setSavedId(created.id);
      setLoadedNoteId(created.id);
      setSnapshot(next);
      resumeFocusNoteId = created.id;
      navigate(`/knowledge/${created.id}`, { replace: true });
      return;
    }

    const updated = await updateNote.mutateAsync({
      id: savedIdRef.current,
      patch: {
        title: effectiveTitle,
        content: normalizedHtml,
        tags,
        projectId: projectId === 'none' ? null : projectId,
        areaId: projectId !== 'none' ? null : areaId === 'none' ? null : areaId,
      },
      silent,
    });

    if (!mountedRef.current) return;
    setSnapshot(snapshotFrom(updated));
  };

  const enqueueSave = useCallback((silent: boolean) => {
    saveCountRef.current += 1;
    setIsSaving(true);

    const run = saveChainRef.current
      .then(() => saveImplRef.current(silent))
      .catch(() => {});

    saveChainRef.current = run;
    return run.finally(() => {
      saveCountRef.current -= 1;
      if (mountedRef.current && saveCountRef.current === 0) {
        setIsSaving(false);
      }
    });
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const timer = window.setTimeout(() => {
      void enqueueSave(true);
    }, AUTOSAVE_MS);
    return () => window.clearTimeout(timer);
  }, [dirty, normalizedTitle, normalizedHtml, projectId, areaId, tags, enqueueSave]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (dirtyRef.current && !deletingRef.current) {
        void saveImplRef.current(true);
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && !event.shiftKey && event.key.toLowerCase() === 's') {
        event.preventDefault();
        void enqueueSave(false);
        return;
      }

      if ((event.metaKey || event.ctrlKey) && event.shiftKey && event.key.toLowerCase() === 'f') {
        event.preventDefault();
        useUiStore.getState().toggleNoteFocusMode();
        return;
      }

      if (event.key === 'Escape' && useUiStore.getState().isNoteFocusMode) {
        useUiStore.getState().setNoteFocusMode(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enqueueSave]);

  useEffect(() => {
    if (!dirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [dirty]);

  if (!isNew && noteQuery.isPending) return <SkeletonList rows={4} />;
  if (!isNew && noteQuery.isError) return <ErrorState onRetry={() => void noteQuery.refetch()} />;

  if (!isNew && noteQuery.isSuccess && !noteQuery.data) {
    return (
      <EmptyState
        icon={BookOpen}
        title="Note not found"
        description="This note may have been deleted. Head back to Notes to keep writing."
        action={<Button onPress={() => navigate('/knowledge')}>Back to Notes</Button>}
      />
    );
  }

  if (!isNew && noteQuery.data && loadedNoteId !== noteQuery.data.id) {
    return <SkeletonList rows={4} />;
  }

  const currentNoteId = savedId ?? noteId ?? null;
  const wordCount = stripHtml(html).split(/\s+/).filter(Boolean).length;
  const status = isSaving
    ? 'Saving…'
    : dirty
      ? 'Edited'
      : currentNoteId
        ? 'Saved'
        : 'Draft';
  const statusDot = isSaving
    ? 'bg-accent'
    : dirty
      ? 'bg-warning'
      : currentNoteId
        ? 'bg-success'
        : 'bg-muted';

  const updateAppearance = (patch: Partial<NoteAppearance>) => {
    setAppearance((prev) => {
      const next: NoteAppearance = { ...prev, ...patch };
      if (!next.icon) delete next.icon;
      if (!next.cover) delete next.cover;
      if (currentNoteId) setNoteAppearance(currentNoteId, next);
      return next;
    });
  };

  const activeCover = NOTE_COVERS.find((entry) => entry.id === appearance.cover);
  const linkedProject = (projects ?? []).find((entry) => entry.id === projectId);
  const inheritedArea = linkedProject?.areaId
    ? (areas ?? []).find((entry) => entry.id === linkedProject.areaId)
    : undefined;

  const handleExport = () => {
    const exportTitle = title.trim() || 'Untitled note';
    const markdown = noteToMarkdown({
      title: exportTitle,
      tags,
      content: cleanHtml(html),
    });
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = markdownFileName(exportTitle);
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    toast.success('Markdown exported');
  };

  const handleDone = async () => {
    setIsFinishing(true);
    try {
      await enqueueSave(false);
      setNoteFocusMode(false);
      navigate('/knowledge');
    } finally {
      if (mountedRef.current) setIsFinishing(false);
    }
  };

  return (
    <>
      <div
        className={cn(
          isFocusMode
            ? 'motion-overlay fixed inset-0 z-50 flex flex-col bg-background pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]'
            : '',
        )}
      >
        {/* Minimal Notion-style top breadcrumb & action bar */}
        <header
          className={cn(
            'flex shrink-0 flex-wrap items-center justify-between gap-2 pb-3',
            isFocusMode
              ? 'border-b border-border/70 px-5 py-3'
              : 'border-b border-border/60',
          )}
        >
          <div className="flex min-w-0 items-center gap-1.5 text-xs">
            {isFocusMode ? (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs text-muted"
                aria-label="Exit full screen"
                onPress={() => setNoteFocusMode(false)}
              >
                <Minimize2 className="size-3.5" aria-hidden />
                <span>Exit focus</span>
              </Button>
            ) : (
              <Link
                to="/knowledge"
                className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 font-medium text-muted transition-colors hover:bg-surface-secondary hover:text-foreground"
              >
                <ArrowLeft className="size-3.5" aria-hidden />
                Notes
              </Link>
            )}
            <span className="text-muted/50" aria-hidden>
              /
            </span>
            <span className="flex min-w-0 items-center gap-1.5 truncate font-medium text-foreground">
              {appearance.icon ? <span>{appearance.icon}</span> : null}
              <span className="truncate">{title.trim() || 'Untitled note'}</span>
            </span>
          </div>

          <div className="flex items-center gap-1">
            <span
              className="mr-1 inline-flex items-center gap-1.5 rounded-full bg-surface-secondary/80 px-2.5 py-1 text-[11px] text-muted"
              aria-live="polite"
            >
              <span className={cn('size-1.5 rounded-full', statusDot)} aria-hidden />
              {status}
            </span>

            <Button
              isIconOnly
              size="sm"
              variant="ghost"
              aria-label="Export as Markdown"
              className="size-7 rounded-full text-muted"
              onPress={handleExport}
            >
              <Download className="size-3.5" aria-hidden />
            </Button>

            {isFocusMode ? null : (
              <Button
                isIconOnly
                size="sm"
                variant="ghost"
                aria-label="Expand to full screen"
                className="size-7 rounded-full text-muted"
                onPress={() => setNoteFocusMode(true)}
              >
                <Maximize2 className="size-3.5" aria-hidden />
              </Button>
            )}

            {currentNoteId ? (
              <Button
                isIconOnly
                size="sm"
                variant="ghost"
                aria-label="Delete note"
                onPress={() => setIsDeleteOpen(true)}
                className="size-7 rounded-full text-muted hover:text-danger"
              >
                <Trash2 className="size-3.5" aria-hidden />
              </Button>
            ) : null}

            <Button
              size="sm"
              variant="secondary"
              isPending={isFinishing}
              isDisabled={isFinishing}
              onPress={() => void handleDone()}
              className="ml-1 h-7 rounded-full px-3 text-xs"
            >
              Done
            </Button>
          </div>
        </header>

        {/* Scrollable Notion Document Canvas */}
        <div
          className={cn(
            isFocusMode ? 'paper-scroll min-h-0 flex-1 overflow-y-auto px-4 py-6 sm:px-10' : 'pt-4',
          )}
        >
          <div className="mx-auto w-full max-w-3xl">
            {/* Optional Cover Banner */}
            {activeCover ? (
              <div
                className={cn(
                  'group relative mb-5 h-36 w-full overflow-hidden rounded-2xl sm:h-44',
                  activeCover.className,
                )}
              >
                <div className="absolute right-3 bottom-3 flex items-center gap-1.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
                  <Popover>
                    <Button
                      size="sm"
                      variant="secondary"
                      className="h-7 rounded-full bg-black/55 px-2.5 text-[11px] text-white backdrop-blur hover:bg-black/75"
                    >
                      Change cover
                    </Button>
                    <Popover.Content placement="bottom end" className="w-60">
                      <Popover.Dialog>
                        <Popover.Heading className="text-xs">Page cover</Popover.Heading>
                        <div className="mt-2 grid grid-cols-3 gap-2">
                          {NOTE_COVERS.map((cover) => (
                            <button
                              key={cover.id}
                              type="button"
                              title={cover.label}
                              onClick={() => updateAppearance({ cover: cover.id })}
                              className={cn(
                                'h-10 rounded-lg ring-offset-2 ring-offset-surface transition-shadow',
                                cover.className,
                                appearance.cover === cover.id && 'ring-2 ring-accent',
                              )}
                            />
                          ))}
                        </div>
                      </Popover.Dialog>
                    </Popover.Content>
                  </Popover>

                  <button
                    type="button"
                    aria-label="Remove cover"
                    onClick={() => updateAppearance({ cover: undefined })}
                    className="flex size-7 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur transition-colors hover:bg-black/75"
                  >
                    <X className="size-3.5" aria-hidden />
                  </button>
                </div>
              </div>
            ) : null}

            <div className="sm:pl-8">
              {/* Page Icon + Quick Add Icon / Cover actions */}
              <div className="group/head mb-2 flex flex-wrap items-center gap-2">
                {appearance.icon ? (
                  <Popover>
                    <Button
                      variant="ghost"
                      aria-label="Change page icon"
                      className={cn(
                        'relative z-10 flex size-14 min-w-14 items-center justify-center rounded-2xl p-0 text-4xl hover:bg-surface-secondary',
                        activeCover && '-mt-12 bg-surface shadow-sm ring-4 ring-surface hover:bg-surface-secondary',
                      )}
                    >
                      {appearance.icon}
                    </Button>
                    <Popover.Content placement="bottom start" className="w-64">
                      <Popover.Dialog>
                        <div className="flex items-center justify-between">
                          <Popover.Heading className="text-xs">Page icon</Popover.Heading>
                          <button
                            type="button"
                            onClick={() => updateAppearance({ icon: undefined })}
                            className="text-[11px] text-muted hover:text-danger"
                          >
                            Remove
                          </button>
                        </div>
                        <div className="mt-2 grid grid-cols-8 gap-1">
                          {NOTE_ICONS.map((emoji) => (
                            <button
                              key={emoji}
                              type="button"
                              onClick={() => updateAppearance({ icon: emoji })}
                              className="flex size-7 items-center justify-center rounded-md text-base hover:bg-surface-secondary"
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      </Popover.Dialog>
                    </Popover.Content>
                  </Popover>
                ) : null}

                <div className="flex items-center gap-1">
                  {!appearance.icon ? (
                    <button
                      type="button"
                      onClick={() => updateAppearance({ icon: NOTE_ICONS[0] })}
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-muted transition-colors hover:bg-surface-secondary hover:text-foreground"
                    >
                      <SmilePlus className="size-3.5" aria-hidden />
                      Add icon
                    </button>
                  ) : null}

                  {!activeCover ? (
                    <button
                      type="button"
                      onClick={() => updateAppearance({ cover: 'sunrise' as NoteCoverId })}
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-muted transition-colors hover:bg-surface-secondary hover:text-foreground"
                    >
                      <ImagePlus className="size-3.5" aria-hidden />
                      Add cover
                    </button>
                  ) : null}
                </div>
              </div>

              {/* Borderless Notion Page Title */}
              <textarea
                ref={titleRef}
                rows={1}
                autoFocus={isNew}
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    const editorEl = document.querySelector<HTMLElement>('.tiptap--plain');
                    editorEl?.focus();
                  }
                }}
                aria-label="Page title"
                placeholder="Untitled"
                className="w-full resize-none overflow-hidden bg-transparent text-3xl leading-[1.15] font-bold tracking-[-0.03em] text-foreground outline-none placeholder:text-muted/40 sm:text-4xl"
              />

              {/* Compact Notion-style Property Table */}
              <section aria-label="Page properties" className="mt-4 flex flex-col gap-1.5 text-xs">
                <div className="grid grid-cols-[96px_1fr] items-center gap-2 rounded-lg py-0.5">
                  <span className="flex items-center gap-1.5 font-medium text-muted">
                    <FolderKanban className="size-3.5" aria-hidden />
                    Project
                  </span>
                  <div className="flex min-w-0 items-center">
                    <Select
                      value={projectId}
                      onChange={(value) => setProjectId((value as string) ?? 'none')}
                      aria-label="Link note to a project"
                      className="w-full min-w-0 max-w-xs"
                    >
                      <Select.Trigger className="h-auto min-h-8 w-full min-w-0 rounded-lg border-transparent bg-transparent py-1 pr-7 pl-2 text-xs shadow-none hover:bg-surface-secondary">
                        <Select.Value className="truncate" />
                        <Select.Indicator />
                      </Select.Trigger>
                      <Select.Popover>
                        <ListBox>
                          <ListBox.Item id="none" textValue="Empty">
                            Empty
                            <ListBox.ItemIndicator />
                          </ListBox.Item>
                          {(projects ?? []).map((project) => (
                            <ListBox.Item key={project.id} id={project.id} textValue={project.name}>
                              {project.key} · {project.name}
                              <ListBox.ItemIndicator />
                            </ListBox.Item>
                          ))}
                        </ListBox>
                      </Select.Popover>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-[96px_1fr] items-center gap-2 rounded-lg py-1">
                  <span className="flex items-center gap-1.5 font-medium text-muted">
                    <Shapes className="size-3.5" aria-hidden />
                    Area
                  </span>
                  <div className="flex items-center">
                    {projectId !== 'none' ? (
                      <span className="px-2 py-1 text-xs text-muted">
                        {inheritedArea ? (
                          <AppTag variant={inheritedArea.tone}>{inheritedArea.name} (from project)</AppTag>
                        ) : (
                          'Managed by project'
                        )}
                      </span>
                    ) : (
                      <Select
                        value={areaId}
                        onChange={(value) => setAreaId((value as string) ?? 'none')}
                        aria-label="Link note to an area"
                        className="w-full min-w-0 max-w-xs"
                      >
                        <Select.Trigger className="h-auto min-h-8 w-full min-w-0 rounded-lg border-transparent bg-transparent py-1 pr-7 pl-2 text-xs shadow-none hover:bg-surface-secondary">
                          <Select.Value className="truncate" />
                          <Select.Indicator />
                        </Select.Trigger>
                        <Select.Popover>
                          <ListBox>
                            <ListBox.Item id="none" textValue="Empty">
                              Empty
                              <ListBox.ItemIndicator />
                            </ListBox.Item>
                            {(areas ?? []).map((area) => (
                              <ListBox.Item key={area.id} id={area.id} textValue={area.name}>
                                {area.name}
                                <ListBox.ItemIndicator />
                              </ListBox.Item>
                            ))}
                          </ListBox>
                        </Select.Popover>
                      </Select>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-[96px_1fr] items-start gap-2 rounded-lg py-1">
                  <span className="mt-1.5 flex items-center gap-1.5 font-medium text-muted">
                    <Tag className="size-3.5" aria-hidden />
                    Tags
                  </span>
                  <div className="min-w-0 px-1">
                    <TagInput tags={tags} onChange={setTags} />
                  </div>
                </div>

                <div className="grid grid-cols-[96px_1fr] items-center gap-2 rounded-lg py-1">
                  <span className="flex items-center gap-1.5 font-medium text-muted">
                    <Clock className="size-3.5" aria-hidden />
                    Edited
                  </span>
                  <div className="flex flex-wrap items-center gap-2 px-2 text-xs text-muted">
                    {noteQuery.data ? <RelativeTime iso={noteQuery.data.updatedAt} /> : <span>Just now</span>}
                    <span aria-hidden>·</span>
                    <span className="tabular-nums">{wordCount} words</span>
                  </div>
                </div>
              </section>

              <div className="my-5 h-px bg-border/80" />

              {/* Borderless Notion Block Editor */}
              <RichTextEditor
                value={html}
                onChange={setHtml}
                label="Page content"
                variant="notion"
                plain
                minHeight="lg"
                placeholder="Write something, or type '/' for blocks, checklists, callouts, and tables…"
                autoFocus={resumeFocusNoteId === noteId}
                onAutoFocus={() => {
                  resumeFocusNoteId = null;
                }}
              />

              {currentNoteId ? (
                <div className="mt-6 border-t border-border/70 pt-5">
                  <AttachmentsPanel entityType="note" entityId={currentNoteId} />
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete this note?"
        description="The note will be removed permanently."
        confirmLabel="Delete note"
        isDanger
        isPending={deleteNote.isPending}
        onConfirm={() => {
          if (!currentNoteId) return;
          deletingRef.current = true;
          deleteNote.mutate(currentNoteId, {
            onSuccess: () => navigate('/knowledge', { replace: true }),
            onError: () => {
              deletingRef.current = false;
            },
          });
        }}
      />
    </>
  );
}
