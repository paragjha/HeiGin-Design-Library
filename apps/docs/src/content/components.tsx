import * as React from "react";
import { Pencil, Plus } from "lucide-react";
import {
  AlertDialog,
  Avatar,
  Badge,
  BorderBeam,
  Breadcrumb,
  Button,
  Card,
  CardHeader,
  Checkbox,
  Dialog,
  DialogClose,
  DialogContent,
  DialogTrigger,
  Drawer,
  DrawerContent,
  DrawerTrigger,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  EmptyState,
  Field,
  HeiGinMark,
  IconButton,
  Input,
  Loader,
  Pagination,
  Popover,
  PopoverContent,
  PopoverTrigger,
  RadioGroup,
  SearchInput,
  Select,
  Skeleton,
  Spinner,
  Switch,
  Tab,
  Table,
  Tabs,
  TabsList,
  TabsPanel,
  Textarea,
  ToastProvider,
  Tooltip,
  TypeMotion,
  TooltipProvider,
  WorkspaceSwitcher,
  useToast,
  type BadgeTone,
  type BorderBeamMood,
  type BorderBeamState,
  type BorderBeamVariant,
  type ButtonSize,
  type ButtonVariant,
  type LoaderVariant,
  type ToastTone,
  type TypeMotionEffect,
  type Workspace,
} from "@heigin/ui";
import { definePlayground } from "../components/Playground";
import type { ComponentDocEntry } from "./types";

const LazyThinkingOrb = React.lazy(() => import("@heigin/ui").then((m) => ({ default: m.ThinkingOrb })));
type ThinkingOrbState = "working" | "searching" | "solving" | "listening" | "connecting" | "weaving" | "composing" | "breathing" | "shaping";

const q = (s: string) => JSON.stringify(s);

// ─── helpers for complex playgrounds ────────────────────────────────────────

function ToastDemo({ tone, title, description }: { tone: string; title: string; description: string }) {
  const { toast } = useToast();
  return (
    <Button variant="secondary" size="sm" onClick={() => toast({ title, description: description || undefined, tone: tone as ToastTone })}>
      Show toast
    </Button>
  );
}

const TABLE_ROWS = [
  { id: "1", name: "Asha Rao", status: "Qualified", value: "₹8,49,600" },
  { id: "2", name: "Vikram Iyer", status: "New", value: "₹2,10,000" },
  { id: "3", name: "Neha Kapoor", status: "Contacted", value: "₹5,35,000" },
];
const TABLE_COLS = [
  { id: "name", header: "Name", cell: (r: (typeof TABLE_ROWS)[0]) => r.name },
  { id: "status", header: "Status", cell: (r: (typeof TABLE_ROWS)[0]) => r.status },
  { id: "value", header: "Value", cell: (r: (typeof TABLE_ROWS)[0]) => r.value, align: "end" as const },
];

// ─── docs ───────────────────────────────────────────────────────────────────

export const componentDocs: ComponentDocEntry[] = [
  // ───────────── Actions
  {
    slug: "button",
    title: "Button",
    group: "Actions",
    manifest: "button",
    propsFor: ["Button"],
    description: "Triggers an action. Primary is HeiGin's near-black accent; there is one primary action per view.",
    evidence: "observed",
    evidenceNote: "Login page and app chrome: 13px/500 label, 6px radius, #1f1f1f fill with #3a3a3a hover, 32px tall from 768px and 44px below it, 150ms colour transition, disabled at 50% opacity.",
    states: ["default", "hover", "focus-visible", "active", "disabled", "loading"],
    playground: definePlayground({
      controls: {
        variant: { type: "select", label: "Variant", options: ["primary", "secondary", "ghost", "danger", "link"], default: "primary" },
        size: { type: "select", label: "Size", options: ["sm", "md", "lg"], default: "md" },
        label: { type: "text", label: "Label", default: "Create lead" },
        icon: { type: "boolean", label: "Leading icon", default: false },
        disabled: { type: "boolean", label: "Disabled", default: false },
        loading: { type: "boolean", label: "Loading", default: false },
      },
      render: (v) => (
        <Button
          variant={v.variant as ButtonVariant}
          size={v.size as ButtonSize}
          disabled={v.disabled}
          loading={v.loading}
          leadingIcon={v.icon ? <Plus strokeWidth={1.6} /> : undefined}
        >
          {v.label}
        </Button>
      ),
      code: (v) =>
        `${v.icon ? 'import { Plus } from "lucide-react";\n' : ""}import { Button } from "@heigin/ui";\n\n<Button${v.variant !== "primary" ? ` variant=${q(v.variant)}` : ""}${v.size !== "md" ? ` size=${q(v.size)}` : ""}${v.icon ? " leadingIcon={<Plus strokeWidth={1.6} />}" : ""}${v.disabled ? " disabled" : ""}${v.loading ? " loading" : ""}>\n  ${v.label}\n</Button>`,
    }),
    examples: [
      { file: "variants", title: "Variants" },
      { file: "states", title: "Icons, sizes and loading", description: "Loading keeps focus and width, sets aria-busy and ignores clicks." },
    ],
    a11y: [
      "Renders a native <button> with type=\"button\" so it never submits forms by accident; pass type=\"submit\" explicitly.",
      "Focus-visible outline: 2px #3b82f6 at 1px offset, matching production.",
      "Loading uses aria-busy and aria-disabled (not the disabled attribute), so keyboard focus is not lost mid-action.",
      "Icon-only actions must use IconButton, which requires an accessible label.",
    ],
    responsive: "Grows to the 44px touch target below 768px (opt out with touch={false} for dense toolbars).",
  },
  {
    slug: "hold-delete-button",
    title: "Hold delete button",
    group: "Actions",
    manifest: "hold-delete-button",
    propsFor: ["HoldDeleteButton"],
    description: "Press and hold to delete. The label types itself away into the bin while pixels fill the pill, then it folds into a small bin with an Undo.",
    evidence: "proposed",
    evidenceNote: "Inspired by the Hold to Delete Button on Vibrant Design. New to HeiGin UI.",
    states: ["rest", "holding", "released early", "deleted", "undo", "disabled", "reduced motion"],
    examples: [{ file: "demo", title: "On light and dark", description: "Hold to delete, let go early to take it back, or press Undo afterwards." }],
    a11y: [
      "Hold Space or Enter for the same effect; letting go early cancels.",
      "A screen reader's click runs the whole hold, since assistive tech can't keep a button pressed. Undo stays until it is used.",
      "Completion is announced. Under reduced motion the letters stop flying and the pixels stop flickering; the fill still shows progress.",
    ],
    responsive: "56px tall, as wide as its label.",
  },
  {
    slug: "hold-to-confirm",
    title: "Hold to confirm",
    group: "Actions",
    manifest: "hold-to-confirm",
    propsFor: ["HoldToConfirm"],
    description: "For actions that can't be undone: hold and a bar of pixels fills segment by segment while the label counts down. Let go and it drains.",
    evidence: "proposed",
    evidenceNote: "Inspired by the Hold to Delete Confirmation on Vibrant Design. New to HeiGin UI.",
    states: ["rest", "holding", "released early", "done", "disabled", "reduced motion"],
    examples: [{ file: "demo", title: "Delete a workspace", description: "Say what will be removed next to the button, then ask for the hold." }],
    a11y: [
      "Hold Space or Enter for the same effect; letting go early cancels.",
      "The accessible name stays the same while the visible label counts down, so screen readers aren't read a number ten times a second. Completion is announced.",
      "Under reduced motion the closing wave and the drawn tick are off; the fill still shows progress.",
    ],
    responsive: "Fills its container; the 18 segments scale with it.",
  },
  {
    slug: "icon-button",
    title: "Icon button",
    group: "Actions",
    manifest: "icon-button",
    propsFor: ["IconButton"],
    description: "Square, icon-only button for row actions and toolbars. The label is required and becomes the accessible name.",
    evidence: "observed",
    evidenceNote: "Record actions (\"More actions\"), dialog close, sidebar collapse: 28px square ghost buttons (44px on mobile) in muted ink, hover #f2f2f2.",
    states: ["default", "hover", "focus-visible", "active", "disabled", "loading"],
    playground: definePlayground({
      controls: {
        label: { type: "text", label: "Label", default: "Edit" },
        variant: { type: "select", label: "Variant", options: ["ghost", "secondary", "primary", "danger"], default: "ghost" },
        size: { type: "select", label: "Size", options: ["sm", "md", "lg"], default: "md" },
        disabled: { type: "boolean", label: "Disabled", default: false },
      },
      render: (v) => (
        <IconButton
          label={v.label}
          icon={<Pencil strokeWidth={1.6} />}
          variant={v.variant as ButtonVariant}
          size={v.size as ButtonSize}
          disabled={v.disabled}
        />
      ),
      code: (v) =>
        `import { Pencil } from "lucide-react";\nimport { IconButton } from "@heigin/ui";\n\n<IconButton\n  label=${q(v.label)}\n  icon={<Pencil strokeWidth={1.6} />}${v.variant !== "ghost" ? `\n  variant=${q(v.variant)}` : ""}${v.size !== "md" ? `\n  size=${q(v.size)}` : ""}${v.disabled ? "\n  disabled" : ""}\n/>`,
    }),
    examples: [{ file: "basic", title: "Icon buttons" }],
    a11y: ["`label` is required: it sets aria-label and a native title tooltip.", "Use strokeWidth={1.6} on Lucide icons to match production."],
  },

  // ───────────── Forms
  {
    slug: "field",
    title: "Field",
    group: "Forms",
    manifest: "field",
    propsFor: ["Field"],
    description: "Wraps one control with a label, helper text and a validation message, and wires the ids and ARIA attributes automatically.",
    evidence: "observed",
    evidenceNote: "Settings and New Task forms: labels 12.5px/400 muted with 6px gap, helper text 12.5px muted, required shown as \"Title *\". Error styling was not triggered (no form was submitted) and is proposed.",
    states: ["default", "required", "error", "disabled"],
    playground: definePlayground({
      controls: {
        label: { type: "text", label: "Label", default: "Email address" },
        description: { type: "text", label: "Helper text", default: "We'll never share your email." },
        error: { type: "text", label: "Error", default: "" },
        required: { type: "boolean", label: "Required", default: false },
        disabled: { type: "boolean", label: "Disabled", default: false },
      },
      render: (v) => (
        <div style={{ width: 300 }}>
          <Field label={v.label} description={v.description || undefined} error={v.error || undefined} required={v.required} disabled={v.disabled}>
            <Input placeholder="you@example.com" />
          </Field>
        </div>
      ),
      code: (v) =>
        `import { Field, Input } from "@heigin/ui";\n\n<Field label=${q(v.label)}${v.description ? ` description=${q(v.description)}` : ""}${v.error ? ` error=${q(v.error)}` : ""}${v.required ? " required" : ""}${v.disabled ? " disabled" : ""}>\n  <Input placeholder="you@example.com" />\n</Field>`,
    }),
    examples: [{ file: "validation", title: "Form validation", description: "Validates on submit; errors are announced through role=\"alert\" and linked with aria-describedby." }],
    a11y: [
      "The label is a real <label for>.",
      "The description and error are joined into aria-describedby.",
      "When error is set, the control gets aria-invalid and the message has role=\"alert\".",
      "The required asterisk is aria-hidden; required state is conveyed by the required attribute.",
    ],
  },
  {
    slug: "image-upload",
    title: "Image upload",
    group: "Forms",
    manifest: "image-upload",
    propsFor: ["ImageUpload"],
    description: "A single-image dropzone that brings the photo into focus as the transfer progresses.",
    evidence: "proposed",
    evidenceNote: "Inspired by Aadi’s upload animation on Vibrant Design. This interaction is new to HeiGin UI.",
    states: ["idle", "dragging", "uploading", "cancelled", "error", "complete"],
    examples: [{ file: "demo", title: "Local preview", description: "Drop a file or browse for one. This demo simulates a transfer locally. Supply your own upload function to send files." }],
    a11y: ["The chooser and cancel action are keyboard accessible. Progress, errors and completion are announced.", "Respects reduced motion preferences."],
    responsive: "The 8∶5 preview scales to the card width.",
  },
  {
    slug: "otp-input",
    title: "OTP input",
    group: "Forms",
    manifest: "otp-input",
    propsFor: ["OtpInput"],
    description: "A one-time code field whose digits grow out of dash placeholders, with a sliding caret, a checking sweep, and error and success states.",
    evidence: "proposed",
    evidenceNote: "Inspired by the Dash OTP Input on Vibrant Design. This interaction is new to HeiGin UI.",
    states: ["empty", "typing", "verifying", "error", "success", "disabled"],
    examples: [{ file: "demo", title: "Verify a code", description: "246810 is the right code in this demo. Any other six digits shows the error and clears the field." }],
    a11y: [
      "One real text input underneath, with autocomplete=\"one-time-code\" and a numeric keyboard, so typing, pasting and SMS autofill all work.",
      "Status changes are announced through a hidden status line; aria-invalid is set on error.",
      "Under reduced motion the glyphs swap instead of morphing and the sweep is off.",
    ],
    responsive: "Fixed 44 × 55 tiles; six fit in 320px.",
  },
  {
    slug: "input",
    title: "Input",
    group: "Forms",
    manifest: "input",
    propsFor: ["Input"],
    description: "Single-line text input. Works inside a Field or standalone with aria-label.",
    evidence: "observed",
    evidenceNote: "Login email and password inputs: 32px tall with 13px text from 768px, 44px tall with 16px text on mobile (16px prevents iOS zoom), 10px horizontal padding, #ebebeb border, card shadow. On focus the border changes to #dcdcdc and a 3px rgb(0 0 0 / 5%) ring appears.",
    states: ["default", "hover", "focus", "error", "disabled", "read-only"],
    playground: definePlayground({
      controls: {
        label: { type: "text", label: "Label", default: "Company" },
        placeholder: { type: "text", label: "Placeholder", default: "Northwind Industrial" },
        description: { type: "text", label: "Helper text", default: "" },
        error: { type: "text", label: "Error", default: "" },
        disabled: { type: "boolean", label: "Disabled", default: false },
        required: { type: "boolean", label: "Required", default: false },
      },
      render: (v) => (
        <div style={{ width: 300 }}>
          <Field label={v.label} description={v.description || undefined} error={v.error || undefined} disabled={v.disabled} required={v.required}>
            <Input placeholder={v.placeholder} />
          </Field>
        </div>
      ),
      code: (v) =>
        `import { Field, Input } from "@heigin/ui";\n\n<Field label=${q(v.label)}${v.description ? ` description=${q(v.description)}` : ""}${v.error ? ` error=${q(v.error)}` : ""}${v.disabled ? " disabled" : ""}${v.required ? " required" : ""}>\n  <Input placeholder=${q(v.placeholder)} />\n</Field>`,
    }),
    examples: [{ file: "states", title: "States" }],
    a11y: [
      "Production's focus border (#dcdcdc, 1.37:1) is too faint to see. HeiGin UI uses #737373 (4.6:1) with the same soft ring; the design audit records this as an intentional deviation.",
      "Invalid inputs get a red border, aria-invalid and a linked text message, so meaning never relies on colour alone.",
    ],
    responsive: "44px tall with 16px text below 768px; 32px tall with 13px text at 768px and above.",
  },
  {
    slug: "textarea",
    title: "Textarea",
    group: "Forms",
    manifest: "textarea",
    propsFor: ["Textarea"],
    description: "Multi-line text input with the same chrome as Input. Resizes vertically.",
    evidence: "observed",
    evidenceNote: "Settings (registered address) and New Task (notes) use a textarea with the shared input chrome.",
    states: ["default", "focus", "error", "disabled", "read-only"],
    playground: definePlayground({
      controls: {
        label: { type: "text", label: "Label", default: "Notes" },
        placeholder: { type: "text", label: "Placeholder", default: "Add notes about this lead…" },
        disabled: { type: "boolean", label: "Disabled", default: false },
      },
      render: (v) => (
        <div style={{ width: 360 }}>
          <Field label={v.label} disabled={v.disabled}>
            <Textarea placeholder={v.placeholder} />
          </Field>
        </div>
      ),
      code: (v) =>
        `import { Field, Textarea } from "@heigin/ui";\n\n<Field label=${q(v.label)}${v.disabled ? " disabled" : ""}>\n  <Textarea placeholder=${q(v.placeholder)} />\n</Field>`,
    }),
    examples: [{ file: "basic", title: "Character limit" }],
    a11y: ["Put a live character count in the Field description so it is announced with the control."],
  },
  {
    slug: "glow-prompt",
    title: "Glow prompt",
    group: "Forms",
    manifest: "glow-prompt",
    propsFor: ["GlowPrompt", "GlowPromptChip"],
    description:
      "A dark prompt bar with a rainbow pixel equalizer glowing along its lower edge. The glow idles in a slow wave, jumps while you type and races while the agent works, when the send button turns into a stop button. Controls sit on the glow; a hint strip tucks in underneath.",
    evidence: "proposed",
    evidenceNote: "Not in the live CRM. For the agent composer and any AI prompt entry. Dark in both themes on purpose: the rainbow needs a dark ground to read.",
    states: ["idle (slow wave)", "typing (the wave jumps)", "working (fast drift, stop button)", "empty (send disabled)", "disabled", "reduced motion (still wave)"],
    examples: [
      {
        file: "composer",
        title: "Agent composer",
        description: "Type a prompt and press Enter: the agent works for a few seconds, then it's ready again. Files, drafts and the model picker are GlowPromptChip buttons; the strip underneath holds a tip and three shortcuts.",
      },
    ],
    a11y: [
      "The text box is named by label (\"Prompt\" by default). Enter sends, Shift+Enter adds a line, and typing with an input method (IME) never sends by accident.",
      "Send is disabled while the prompt is empty. While working it becomes a Stop button, and a hidden status line announces \"Working on it\".",
      "The equalizer is decoration on two aria-hidden canvases. It pauses off screen and in background tabs, and holds still under reduced motion.",
      "Icon-only GlowPromptChip buttons need an aria-label.",
    ],
    responsive: "Fills its container. Controls wrap onto a second row on narrow screens, and the text box grows with the text up to 220px, then scrolls.",
  },
  {
    slug: "dictation",
    title: "Dictation",
    group: "Forms",
    manifest: "dictation",
    propsFor: ["Dictation"],
    description:
      "Speech to text in the Glow prompt style. Press the microphone and talk: the rainbow pixel equalizer follows your voice, the words appear as they're recognised, and each finished phrase is handed to onTranscript.",
    evidence: "proposed",
    evidenceNote: "Not in the live CRM. For notes, replies and prompts by voice. Uses the browser's speech recognition (Chrome, Edge, Safari) and asks for the microphone only on the first press.",
    states: ["idle", "starting (asking for the microphone)", "listening (equalizer follows your voice, timer)", "words still being recognised (dimmed)", "microphone blocked", "not available in this browser", "reduced motion"],
    examples: [
      {
        file: "notes",
        title: "Dictate a note",
        description: "Press the microphone and say a sentence; each finished phrase is added to the note below. Your browser asks for the microphone first, and nothing is sent anywhere by this demo.",
      },
    ],
    a11y: [
      "A <section> named by label. The button is a toggle (aria-pressed) named \"Start dictation\" or \"Stop dictation\".",
      "Finished phrases are a polite live region; words still being recognised are hidden from screen readers, so nothing is read twice.",
      "State changes (listening, a blocked microphone, no support) are announced; problems use an alert.",
      "The equalizer is decoration on aria-hidden canvases. Under reduced motion it stops drifting but still shows your input level.",
    ],
    responsive: "Fills its container. The transcript scrolls once it passes 168px.",
  },
  {
    slug: "search-input",
    title: "Search input",
    group: "Forms",
    manifest: "search-input",
    propsFor: ["SearchInput"],
    description: "Controlled search field with a leading icon and a clear button. Escape clears; Enter calls onSearch.",
    evidence: "inferred",
    evidenceNote: "Leads and Inbox search boxes use the plain input chrome with a placeholder (\"Search leads…\") and no leading icon. The icon and clear button here are an extension.",
    states: ["empty", "filled", "focus", "disabled"],
    playground: definePlayground({
      controls: {
        placeholder: { type: "text", label: "Placeholder", default: "Search leads…" },
        size: { type: "select", label: "Size", options: ["sm", "md", "lg"], default: "md" },
        disabled: { type: "boolean", label: "Disabled", default: false },
      },
      render: (v) => (
        <div style={{ width: 300 }}>
          <SearchInput value="" onValueChange={() => {}} placeholder={v.placeholder} size={v.size as "sm" | "md" | "lg"} disabled={v.disabled} />
        </div>
      ),
      code: (v) =>
        `import { SearchInput } from "@heigin/ui";\n\n<SearchInput\n  value={query}\n  onValueChange={setQuery}\n  placeholder=${q(v.placeholder)}${v.size !== "md" ? `\n  size=${q(v.size)}` : ""}${v.disabled ? "\n  disabled" : ""}\n/>`,
    }),
    examples: [{ file: "basic", title: "Filtering a list" }],
    a11y: ["Uses type=\"search\" (role searchbox).", "The clear button has an accessible name and returns focus to the input.", "Announce result counts in a role=\"status\" region."],
  },
  {
    slug: "select",
    title: "Select",
    group: "Forms",
    manifest: "select",
    propsFor: ["Select"],
    description: "Single-value picker with a custom listbox, built on Base UI Select. Renders a hidden input when `name` is set.",
    evidence: "inferred",
    evidenceNote: "Production uses native <select> elements styled like inputs. This Base UI Select is the design-system select component.",
    states: ["placeholder", "selected", "open", "highlighted option", "disabled option", "error", "disabled"],
    playground: definePlayground({
      controls: {
        placeholder: { type: "text", label: "Placeholder", default: "Select stage…" },
        size: { type: "select", label: "Size", options: ["sm", "md", "lg"], default: "md" },
        disabled: { type: "boolean", label: "Disabled", default: false },
      },
      render: (v) => (
        <div style={{ width: 240 }}>
          <Select
            options={[
              { value: "new", label: "New" },
              { value: "contacted", label: "Contacted" },
              { value: "qualified", label: "Qualified" },
              { value: "proposal", label: "Proposal" },
            ]}
            placeholder={v.placeholder}
            size={v.size as "sm" | "md" | "lg"}
            disabled={v.disabled}
          />
        </div>
      ),
      code: (v) =>
        `import { Select } from "@heigin/ui";\n\n<Select\n  options={stages}\n  value={stage}\n  onValueChange={setStage}\n  placeholder=${q(v.placeholder)}${v.size !== "md" ? `\n  size=${q(v.size)}` : ""}${v.disabled ? "\n  disabled" : ""}\n/>`,
    }),
    examples: [{ file: "basic", title: "Deal stage" }],
    a11y: ["Exposed as a combobox with a listbox popup; arrow keys, Home/End and type-ahead work.", "Disabled options stay visible but cannot be selected."],
  },
  {
    slug: "checkbox",
    title: "Checkbox",
    group: "Forms",
    manifest: "checkbox",
    propsFor: ["Checkbox"],
    description: "Binary or mixed choice. Supports indeterminate for select-all patterns.",
    evidence: "inferred",
    evidenceNote: "Used for table row selection. Styled from the accent and border tokens.",
    states: ["unchecked", "checked", "indeterminate", "hover", "focus-visible", "disabled", "invalid"],
    playground: definePlayground({
      controls: {
        label: { type: "text", label: "Label", default: "Send WhatsApp updates" },
        checked: { type: "boolean", label: "Checked", default: true },
        indeterminate: { type: "boolean", label: "Indeterminate", default: false },
        disabled: { type: "boolean", label: "Disabled", default: false },
      },
      render: (v) => <Checkbox label={v.label} checked={v.checked} indeterminate={v.indeterminate} disabled={v.disabled} />,
      code: (v) =>
        `import { Checkbox } from "@heigin/ui";\n\n<Checkbox label=${q(v.label)}${v.checked ? " checked" : ""}${v.indeterminate ? " indeterminate" : ""}${v.disabled ? " disabled" : ""} onCheckedChange={setChecked} />`,
    }),
    examples: [{ file: "basic", title: "Select all" }],
    a11y: ["role=\"checkbox\" with aria-checked true, false or mixed.", "Space toggles it.", "The visible label is wrapped in <label>, so clicking the text toggles too."],
  },
  {
    slug: "radio-group",
    title: "Radio group",
    group: "Forms",
    manifest: "radio-group",
    propsFor: ["RadioGroup"],
    description: "A labelled set of mutually exclusive options.",
    evidence: "proposed",
    evidenceNote: "Not yet observed in production. Provided for settings forms; review before use.",
    states: ["unselected", "selected", "focus-visible", "disabled"],
    playground: definePlayground({
      controls: {
        label: { type: "text", label: "Group label", default: "Preferred channel" },
        orientation: { type: "select", label: "Orientation", options: ["vertical", "horizontal"], default: "vertical" },
        disabled: { type: "boolean", label: "Disabled", default: false },
      },
      render: (v) => (
        <RadioGroup
          label={v.label}
          options={[
            { value: "whatsapp", label: "WhatsApp" },
            { value: "email", label: "Email" },
            { value: "sms", label: "SMS" },
          ]}
          defaultValue="whatsapp"
          orientation={v.orientation as "vertical" | "horizontal"}
          disabled={v.disabled}
        />
      ),
      code: (v) =>
        `import { RadioGroup } from "@heigin/ui";\n\nconst channels = [\n  { value: "whatsapp", label: "WhatsApp" },\n  { value: "email", label: "Email" },\n  { value: "sms", label: "SMS" },\n];\n\n<RadioGroup\n  label=${q(v.label)}\n  options={channels}\n  value={channel}\n  onValueChange={setChannel}${v.orientation !== "vertical" ? `\n  orientation=${q(v.orientation)}` : ""}${v.disabled ? "\n  disabled" : ""}\n/>`,
    }),
    examples: [{ file: "basic", title: "Preferred channel" }],
    a11y: ["role=\"radiogroup\" labelled by the group label.", "Arrow keys move the selection; Tab enters and leaves the group."],
  },
  {
    slug: "switch",
    title: "Switch",
    group: "Forms",
    manifest: "switch",
    propsFor: ["Switch"],
    description: "On/off toggle for settings that take effect immediately (no Save button).",
    evidence: "inferred",
    evidenceNote: "Settings toggles are expected; exact production styling is pending authenticated inspection.",
    states: ["off", "on", "focus-visible", "disabled"],
    playground: definePlayground({
      controls: {
        label: { type: "text", label: "Label", default: "Auto-assign new leads" },
        checked: { type: "boolean", label: "On", default: true },
        disabled: { type: "boolean", label: "Disabled", default: false },
      },
      render: (v) => <Switch label={v.label} checked={v.checked} disabled={v.disabled} />,
      code: (v) => `import { Switch } from "@heigin/ui";\n\n<Switch label=${q(v.label)}${v.checked ? " checked" : ""}${v.disabled ? " disabled" : ""} onCheckedChange={setOn} />`,
    }),
    examples: [{ file: "basic", title: "Settings" }],
    a11y: ["role=\"switch\" with aria-checked.", "Use a Checkbox instead when the change only applies after a form is submitted."],
  },

  // ───────────── Navigation
  {
    slug: "breadcrumb",
    title: "Breadcrumb",
    group: "Navigation",
    manifest: "breadcrumb",
    propsFor: ["Breadcrumb"],
    description: "Shows the user's current location in a hierarchy with clickable ancestor links.",
    evidence: "proposed",
    evidenceNote: "Standard navigation pattern. Used in the docs site and proposed for CRM record detail pages.",
    states: ["default", "single item (hidden)", "multi-level"],
    playground: definePlayground({
      controls: {
        levels: { type: "select", label: "Levels", options: ["2", "3", "4"], default: "3" },
      },
      render: (v) => {
        const all = [
          { label: "Home", href: "#" },
          { label: "Components", href: "#" },
          { label: "Navigation", href: "#" },
          { label: "Breadcrumb" },
        ];
        return <Breadcrumb items={all.slice(-(Number(v.levels)))} />;
      },
      code: (v) =>
        `import { Breadcrumb } from "@heigin/ui";\n\n<Breadcrumb\n  items={[\n    { label: "Home", href: "/" },\n    { label: "Components", href: "/components" },${Number(v.levels) >= 3 ? '\n    { label: "Navigation", href: "/components/navigation" },' : ""}\n    { label: "Breadcrumb" },\n  ]}\n/>`,
    }),
    examples: [],
    a11y: [
      "Wrapped in <nav aria-label=\"Breadcrumb\">.",
      "The current page has aria-current=\"page\".",
      "Separator chevrons are aria-hidden.",
    ],
    responsive: "The list wraps naturally on narrow viewports.",
  },
  {
    slug: "section-index",
    title: "Section index",
    group: "Navigation",
    manifest: "section-index",
    propsFor: ["SectionIndex"],
    description: "A section index for long pages: a short tick per section, the current one longer and darker, that opens into a card of section names on hover or focus. It follows the scroll; a click on a name scrolls there.",
    evidence: "proposed",
    evidenceNote: "Not in the live CRM. Used on this site's changelog; meant for long pages such as changelogs, guides and record histories.",
    states: ["ticks", "current section", "open card", "hidden off its sections (fixed)", "static"],
    examples: [{ file: "scroll", title: "Following a scrolling box", description: "Scroll the box, then hover or Tab into the ticks. On a page, placement=\"fixed\" pins it to the left edge of the window." }],
    a11y: [
      "A <nav> named by label (\"Sections\" by default); the current section's link has aria-current=\"location\".",
      "The ticks are one button. Focusing it opens the card; clicking it moves focus to the first section's link. Escape closes the card and returns focus to the ticks.",
      "Choosing a section scrolls to it and moves focus into it, so the next Tab continues from there.",
      "Under reduced motion it scrolls instantly and the card opens without easing.",
    ],
    responsive: "placement=\"fixed\" hides below 1024px, where a left-edge index would cover the content. Give each section scroll-margin-top when a sticky header sits over the page.",
  },
  {
    slug: "onboarding-flow",
    title: "Onboarding flow",
    group: "Navigation",
    manifest: "onboarding-flow",
    propsFor: ["OnboardingFlow"],
    description: "Guided setup with a dark split layout, a step indicator and a centred finish.",
    evidence: "proposed",
    evidenceNote: "Inspired by Shobhit’s SuperCmd flow on Vibrant Design. This interaction is new to HeiGin UI.",
    states: ["welcome", "step", "disabled", "complete"],
    examples: [{ file: "demo", title: "Set up HeiGin", description: "Welcome, write and refine a reply, check privacy settings, choose a view, then finish." }],
    a11y: ["Back and Continue preserve the example’s settings. Enter advances from the name field. Escape closes the demo.", "Respects reduced motion preferences."],
    responsive: "The two panels stack below 590px.",
  },
  {
    slug: "tabs",
    title: "Tabs",
    group: "Navigation",
    manifest: "tabs",
    propsFor: ["Tabs", "TabsList", "Tab", "TabsPanel"],
    description: "Switches between related views. The `underline` variant sits on a divider; `pill` is a segmented control.",
    evidence: "observed",
    evidenceNote: "Deal detail (Overview / Activity) and Inbox filters (All / Needs reply / Hot): flat pills, 28px tall, 13.5px, active fill #ebebeb, inactive muted, faint tabular counts. Production renders them as plain buttons without tab roles; this component adds the ARIA tab pattern. The underline variant is proposed.",
    states: ["default", "hover", "active", "focus-visible", "disabled", "with count"],
    playground: definePlayground({
      controls: {
        variant: { type: "select", label: "Variant", options: ["pill", "underline"], default: "pill" },
      },
      render: (v) => (
        <Tabs defaultValue="overview">
          <TabsList variant={v.variant as "pill" | "underline"}>
            <Tab value="overview">Overview</Tab>
            <Tab value="activity">Activity</Tab>
            <Tab value="notes" count={3}>Notes</Tab>
          </TabsList>
          <TabsPanel value="overview"><p style={{ padding: "var(--hg-space-3) 0", color: "var(--hg-color-muted)" }}>Overview content</p></TabsPanel>
          <TabsPanel value="activity"><p style={{ padding: "var(--hg-space-3) 0", color: "var(--hg-color-muted)" }}>Activity feed</p></TabsPanel>
          <TabsPanel value="notes"><p style={{ padding: "var(--hg-space-3) 0", color: "var(--hg-color-muted)" }}>3 notes</p></TabsPanel>
        </Tabs>
      ),
      code: (v) =>
        `import { Tabs, TabsList, Tab, TabsPanel } from "@heigin/ui";\n\n<Tabs defaultValue="overview">\n  <TabsList${v.variant !== "pill" ? ` variant=${q(v.variant)}` : ""}>\n    <Tab value="overview">Overview</Tab>\n    <Tab value="activity">Activity</Tab>\n    <Tab value="notes" count={3}>Notes</Tab>\n  </TabsList>\n  <TabsPanel value="overview">…</TabsPanel>\n  <TabsPanel value="activity">…</TabsPanel>\n  <TabsPanel value="notes">…</TabsPanel>\n</Tabs>`,
    }),
    examples: [{ file: "basic", title: "Underline and pill" }],
    a11y: [
      "role=\"tablist\", role=\"tab\" and role=\"tabpanel\", with aria-selected and aria-controls.",
      "Arrow keys move between tabs; Home and End jump to the ends.",
      "Disabled tabs are skipped.",
    ],
    responsive: "The tab list scrolls horizontally on narrow screens instead of wrapping.",
  },
  {
    slug: "dropdown-menu",
    title: "Dropdown menu",
    group: "Navigation",
    manifest: "dropdown-menu",
    propsFor: ["DropdownMenuContent", "DropdownMenuItem", "DropdownMenuGroup"],
    description: "A list of actions opened from a button. Items can carry an icon, a shortcut hint or a danger tone.",
    evidence: "inferred",
    evidenceNote: "Uses the production popover surface: white, 8px radius, --shadow-popover, popIn 120ms with a 6px rise. Items hover with #f2f2f2.",
    states: ["closed", "open", "highlighted item", "disabled item", "danger item"],
    playground: definePlayground({
      controls: {
        align: { type: "select", label: "Align", options: ["start", "center", "end"], default: "start" },
        hasDanger: { type: "boolean", label: "Danger item", default: true },
      },
      render: (v) => (
        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="secondary" size="sm" />}>Actions</DropdownMenuTrigger>
          <DropdownMenuContent align={v.align as "start" | "center" | "end"}>
            <DropdownMenuItem icon={<Pencil strokeWidth={1.6} />}>Edit</DropdownMenuItem>
            <DropdownMenuItem>Duplicate</DropdownMenuItem>
            {v.hasDanger && <DropdownMenuSeparator />}
            {v.hasDanger && <DropdownMenuItem tone="danger">Delete</DropdownMenuItem>}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
      code: (v) =>
        `import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem${v.hasDanger ? ", DropdownMenuSeparator" : ""} } from "@heigin/ui";\n\n<DropdownMenu>\n  <DropdownMenuTrigger render={<Button variant="secondary" size="sm" />}>\n    Actions\n  </DropdownMenuTrigger>\n  <DropdownMenuContent${v.align !== "start" ? ` align=${q(v.align)}` : ""}>\n    <DropdownMenuItem>Edit</DropdownMenuItem>\n    <DropdownMenuItem>Duplicate</DropdownMenuItem>${v.hasDanger ? "\n    <DropdownMenuSeparator />\n    <DropdownMenuItem tone=\"danger\">Delete</DropdownMenuItem>" : ""}\n  </DropdownMenuContent>\n</DropdownMenu>`,
    }),
    examples: [{ file: "basic", title: "Row actions" }],
    a11y: [
      "role=\"menu\" and role=\"menuitem\".",
      "ArrowDown or Enter on the trigger opens the menu and focuses the first item.",
      "Escape closes it and returns focus to the trigger; type-ahead is supported.",
    ],
    responsive: "Items grow to 44px tall below 768px.",
  },
  {
    slug: "pagination",
    title: "Pagination",
    group: "Navigation",
    manifest: "pagination",
    propsFor: ["Pagination"],
    description: "Previous/next pager with an Indian-grouped range label (1–25 of 1,342).",
    evidence: "proposed",
    evidenceNote: "Production list pagination has not been inspected yet. This compact pager is a proposal.",
    states: ["first page", "middle", "last page"],
    playground: definePlayground({
      controls: {
        page: { type: "select", label: "Page", options: ["1", "2", "3", "4", "5"], default: "1" },
        pageSize: { type: "select", label: "Page size", options: ["10", "25", "50"], default: "25" },
      },
      render: (v) => (
        <Pagination page={Number(v.page)} pageSize={Number(v.pageSize)} totalItems={112} onPageChange={() => {}} />
      ),
      code: (v) =>
        `import { Pagination } from "@heigin/ui";\n\n<Pagination\n  page={page}\n  pageSize={${v.pageSize}}\n  totalItems={totalItems}\n  onPageChange={setPage}\n/>`,
    }),
    examples: [{ file: "basic", title: "Pager" }],
    a11y: ["Wrapped in <nav aria-label=\"Pagination\">.", "The range label is a polite live region.", "Buttons at the ends are disabled, not hidden."],
  },

  // ───────────── Data display
  {
    slug: "table",
    title: "Table",
    group: "Data display",
    manifest: "table",
    propsFor: ["Table"],
    description:
      "Generic data table with configurable columns, skeleton loading, an empty slot, row selection, controlled sorting, bulk actions and per-row actions. It never fetches or reorders data itself.",
    evidence: "observed",
    evidenceNote: "Leads list: table in its own bordered surface (8px radius, no shadow); header cells 36px, 12.5px/400 muted, 14px padding; rows 40px, 13px, hover #f2f2f2, pointer cursor.",
    states: ["populated", "loading", "empty", "selected rows", "sorted", "hover", "bulk actions", "row actions"],
    playground: definePlayground({
      controls: {
        loading: { type: "boolean", label: "Loading", default: false },
        bordered: { type: "boolean", label: "Bordered", default: true },
        density: { type: "select", label: "Density", options: ["default", "compact"], default: "default" },
        selectable: { type: "boolean", label: "Selection", default: false },
      },
      render: (v) => (
        <Table
          caption="Leads"
          columns={TABLE_COLS}
          rows={v.loading ? [] : TABLE_ROWS}
          getRowId={(r) => r.id}
          loading={v.loading}
          bordered={v.bordered}
          density={v.density as "default" | "compact"}
          selectedIds={v.selectable ? new Set<string>() : undefined}
          onSelectionChange={v.selectable ? () => {} : undefined}
        />
      ),
      code: (v) =>
        `import { Table } from "@heigin/ui";\n\n<Table\n  caption="Leads"\n  columns={columns}\n  rows={leads}\n  getRowId={(r) => r.id}${v.loading ? "\n  loading" : ""}${!v.bordered ? "\n  bordered={false}" : ""}${v.density !== "default" ? `\n  density=${q(v.density)}` : ""}${v.selectable ? "\n  selectedIds={selected}\n  onSelectionChange={setSelected}" : ""}\n/>`,
    }),
    examples: [{ file: "states", title: "Populated, loading and empty", description: "Selection, sorting, pagination, bulk actions and per-row actions are controlled by the example; the table only renders." }],
    a11y: [
      "A real <table> with a caption (visually hidden by default) and scope=\"col\" headers.",
      "Sortable headers are buttons, and aria-sort reflects the current direction.",
      "While loading the table sets aria-busy, and the skeletons are aria-hidden.",
      "onRowClick is mouse sugar only; keep a link or button in the row for keyboard users.",
    ],
    responsive: "The table scrolls horizontally inside its container. Mark secondary columns hideOnMobile.",
  },
  {
    slug: "badge",
    title: "Badge",
    group: "Data display",
    manifest: "badge",
    propsFor: ["Badge"],
    description: "Compact status or category label. Status is always tint + ink + word (and optionally a dot or icon), never colour alone.",
    evidence: "observed",
    evidenceNote: "Leads, Today and deal detail: 20px tall, 11.5px/500, 6px padding, 4px radius. Neutral = #f2f2f2 with muted text; info = #eef4ff with #2563eb; danger = #fef2f2 with #dc2626 (HeiGin UI uses the darker proposed danger-ink for contrast).",
    states: ["neutral", "info", "success", "warning", "danger", "outline"],
    playground: definePlayground({
      controls: {
        tone: { type: "select", label: "Tone", options: ["neutral", "info", "success", "warning", "danger", "outline"], default: "success" },
        label: { type: "text", label: "Label", default: "Qualified" },
        dot: { type: "boolean", label: "Dot", default: true },
        size: { type: "select", label: "Size", options: ["sm", "md"], default: "md" },
      },
      render: (v) => (
        <Badge tone={v.tone as BadgeTone} dot={v.dot} size={v.size as "sm" | "md"}>
          {v.label}
        </Badge>
      ),
      code: (v) =>
        `import { Badge } from "@heigin/ui";\n\n<Badge tone=${q(v.tone)}${v.dot ? " dot" : ""}${v.size !== "md" ? ` size=${q(v.size)}` : ""}>${v.label}</Badge>`,
    }),
    examples: [{ file: "tones", title: "Tones" }],
    a11y: ["All tone/ink pairs meet 4.5:1 (success and danger use the proposed darker inks).", "Dots and icons are decorative; the text carries the meaning."],
  },
  {
    slug: "avatar",
    title: "Avatar",
    group: "Data display",
    manifest: "avatar",
    propsFor: ["Avatar"],
    description: "A person or company image, falling back to initials (also used when the image fails to load).",
    evidence: "observed",
    evidenceNote: "Sidebar account footer and Dashboard top reps: circular initials avatars on a neutral fill.",
    states: ["initials", "image", "image error fallback", "decorative"],
    playground: definePlayground({
      controls: {
        name: { type: "text", label: "Name", default: "Asha Rao" },
        size: { type: "select", label: "Size", options: ["xs", "sm", "md", "lg"], default: "md" },
        shape: { type: "select", label: "Shape", options: ["circle", "square"], default: "circle" },
        tinted: { type: "boolean", label: "Tint by name", default: false },
      },
      render: (v) => (
        <Avatar
          name={v.name}
          size={v.size as "xs" | "sm" | "md" | "lg"}
          shape={v.shape as "circle" | "square"}
          tinted={v.tinted}
        />
      ),
      code: (v) =>
        `import { Avatar } from "@heigin/ui";\n\n<Avatar name=${q(v.name)}${v.size !== "md" ? ` size=${q(v.size)}` : ""}${v.shape !== "circle" ? ` shape=${q(v.shape)}` : ""}${v.tinted ? ` tinted` : ""} />`,
    }),
    examples: [{ file: "sizes", title: "Sizes and fallback" }],
    a11y: [
      "role=\"img\" named after the person.",
      "Pass decorative when the name is printed next to the avatar, to avoid it being read twice.",
      "Tinted colours come from a fixed light palette; the ink is paired for 4.5:1 contrast.",
    ],
  },
  {
    slug: "portfolio-card",
    title: "Portfolio card",
    group: "Data display",
    manifest: "portfolio-card",
    propsFor: ["PortfolioCard"],
    description: "A compact profile with a work history, layered project previews and a dimensional flower.",
    evidence: "proposed",
    evidenceNote: "Inspired by Javi’s portfolio on Vibrant Design. This interaction is new to HeiGin UI.",
    states: ["resting", "project preview", "colour shift"],
    examples: [{ file: "demo", title: "Studio profile", description: "Hover or focus a project to preview its cover. Move over the flower to see the colour shift." }],
    a11y: ["Projects and contact details are links. Keyboard focus reveals the same preview as hover.", "Respects reduced motion preferences."],
    responsive: "Previews move above the list in narrow cards. Dates stack below 350px.",
  },
  {
    slug: "card",
    title: "Card",
    group: "Data display",
    manifest: "card",
    propsFor: ["Card", "CardHeader"],
    description: "White surface with a hairline border, 8px radius and the card shadow. Server-component safe.",
    evidence: "observed",
    evidenceNote: "Dashboard panels and pipeline deal cards: 1px #ebebeb border, 8px radius, white, no shadow, 16px (20px from 768px) padding; card titles 13px muted with a 12.5px blue link on the right; interactive cards darken the border on hover.",
    states: ["default", "interactive hover"],
    playground: definePlayground({
      controls: {
        padding: { type: "select", label: "Padding", options: ["none", "sm", "md", "lg"], default: "md" },
        interactive: { type: "boolean", label: "Interactive", default: false },
      },
      render: (v) => (
        <Card padding={v.padding as "none" | "sm" | "md" | "lg"} interactive={v.interactive} style={{ maxWidth: 360 }}>
          <CardHeader title="Pipeline summary" description="Last 30 days" />
          <p style={{ margin: 0, fontSize: 13, color: "var(--hg-color-muted)" }}>18 open deals worth ₹23.1L</p>
        </Card>
      ),
      code: (v) =>
        `import { Card, CardHeader } from "@heigin/ui";\n\n<Card${v.padding !== "md" ? ` padding=${q(v.padding)}` : ""}${v.interactive ? " interactive" : ""}>\n  <CardHeader title="Pipeline summary" description="Last 30 days" />\n  <p>18 open deals worth ₹23.1L</p>\n</Card>`,
    }),
    examples: [{ file: "basic", title: "Cards" }],
    a11y: ["CardHeader renders a real heading (h3 by default; set level to fit the page outline)."],
  },
  {
    slug: "empty-state",
    title: "Empty state",
    group: "Data display",
    manifest: "empty-state",
    propsFor: ["EmptyState"],
    description: "Explains why a view is empty and offers the next step.",
    evidence: "observed",
    evidenceNote: "Inbox: text-only empty states — title 13.5px ink, description 13px muted, centred with generous padding. The optional icon and action are extensions.",
    states: ["inline", "page"],
    playground: definePlayground({
      controls: {
        title: { type: "text", label: "Title", default: "No open leads" },
        description: { type: "text", label: "Description", default: "New enquiries will appear here." },
        action: { type: "boolean", label: "Action", default: true },
      },
      render: (v) => <EmptyState title={v.title} description={v.description} action={v.action ? <Button size="sm">Add lead</Button> : undefined} />,
      code: (v) =>
        `import { Button, EmptyState } from "@heigin/ui";\n\n<EmptyState\n  title=${q(v.title)}\n  description=${q(v.description)}${v.action ? `\n  action={<Button size="sm">Add lead</Button>}` : ""}\n/>`,
    }),
    examples: [{ file: "basic", title: "Approvals inbox" }],
    a11y: ["Plain text, no live region; when results disappear because of a filter, announce the count separately."],
  },
  {
    slug: "skeleton",
    title: "Skeleton and spinner",
    group: "Data display",
    manifest: "skeleton",
    propsFor: ["Skeleton", "Spinner"],
    description: "Skeleton placeholders keep the layout steady while content loads; the spinner shows indeterminate progress.",
    evidence: "observed",
    evidenceNote: "Production CSS uses pulse 1.4s ease-in-out infinite on #f2f2f2 fills, and a 1s linear spin.",
    states: ["loading", "reduced motion"],
    playground: definePlayground({
      controls: {
        shape: { type: "select", label: "Shape", options: ["rect", "text", "circle"], default: "text" },
        showSpinner: { type: "boolean", label: "Show spinner", default: false },
      },
      render: (v) => (
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          {v.shape === "circle" ? (
            <Skeleton shape="circle" width={40} height={40} />
          ) : v.shape === "text" ? (
            <div style={{ display: "grid", gap: 8, width: 200 }}>
              <Skeleton shape="text" width="80%" />
              <Skeleton shape="text" width="60%" />
              <Skeleton shape="text" width="90%" />
            </div>
          ) : (
            <Skeleton shape="rect" width={200} height={80} />
          )}
          {v.showSpinner && <Spinner size="md" />}
        </div>
      ),
      code: (v) =>
        `import { ${v.showSpinner ? "Skeleton, Spinner" : "Skeleton"} } from "@heigin/ui";\n\n${v.shape === "circle" ? '<Skeleton shape="circle" width={40} height={40} />' : v.shape === "text" ? '<Skeleton shape="text" width="80%" />\n<Skeleton shape="text" width="60%" />' : '<Skeleton shape="rect" width={200} height={80} />'}${v.showSpinner ? '\n<Spinner size="md" />' : ""}`,
    }),
    examples: [{ file: "loading", title: "Loading" }],
    a11y: [
      "Skeletons are aria-hidden; mark the container aria-busy instead.",
      "Spinner announces role=\"status\" with a label; pass label={null} when it sits inside a labelled control.",
      "Pulse stops under prefers-reduced-motion.",
    ],
  },

  {
    slug: "kanban-board",
    title: "Kanban board",
    group: "Data display",
    manifest: "kanban-board",
    propsFor: ["KanbanBoard"],
    description: "Sort work by dragging. The card lifts and leans into the movement while a hatched slot slides to where it will land and the rest make room.",
    evidence: "proposed",
    evidenceNote: "Inspired by the Smooth Kanban Drag Board on Vibrant Design. New to HeiGin UI.",
    states: ["rest", "dragging", "over a column", "dropped", "done", "cancelled", "reduced motion"],
    examples: [{ file: "demo", title: "This week's work", description: "Drag a card, or focus one and press Space, then the arrow keys. Cards in Done calm down and get a tick." }],
    a11y: [
      "Space picks a card up, the arrow keys move it, Space drops it and Escape puts it back. Each step is announced and focus stays with the card.",
      "Dragging has no single-tap alternative built in. If your users need one, add a menu that calls the same onColumnsChange.",
      "Under reduced motion cards jump to their place and the lifted card follows the pointer without leaning.",
    ],
    responsive: "Columns share the width down to 232px each, then the board scrolls sideways. On touch, rest a finger on a card to pick it up; near the edge the board scrolls along.",
  },
  {
    slug: "agent-status",
    title: "Agent status",
    group: "Data display",
    manifest: "agent-status",
    propsFor: ["AgentStatus"],
    description: "A 5 × 5 pixel sprite and a short label for what an agent is doing: thinking, searching, writing, running code or asking you.",
    evidence: "proposed",
    evidenceNote: "Inspired by the Pixel Agent Status Icons on Vibrant Design. New to HeiGin UI.",
    states: ["thinking", "searching", "writing", "running", "asking", "paused", "reduced motion"],
    examples: [{ file: "demo", title: "All five states" }],
    a11y: [
      "Renders role=\"status\" with the label as its text; the per-letter highlight is hidden from assistive tech.",
      "label={null} hides the text but keeps it for screen readers.",
      "Holds still under prefers-reduced-motion and pauses when scrolled offscreen.",
    ],
    responsive: "Inline; scale it with the pixel prop.",
  },
  {
    slug: "distortion-wave",
    title: "Distortion wave",
    group: "Data display",
    manifest: "distortion-wave",
    propsFor: ["DistortionWave"],
    description: "A chromatic wave that leaves the pressed button, bends what it crosses and carries one view into the next.",
    evidence: "proposed",
    evidenceNote: "Re-exports the MIT-licensed distortion-waves package by Jakub Antalik, the Distortion Waves reference on Vibrant Design.",
    states: ["first view", "wave", "revealed view", "reverse", "reduced motion"],
    examples: [{ file: "demo", title: "Payment and credits", description: "Confirm sends a wave from the button; Start over runs it back." }],
    a11y: [
      "Both views are ordinary DOM; only the one showing takes focus and clicks.",
      "WebGL2 draws the wave. Without it, or under reduced motion, the views crossfade.",
    ],
    responsive: "Sizes the wave to the element.",
  },
  {
    slug: "space-loader",
    title: "Space loader",
    group: "Data display",
    manifest: "space-loader",
    propsFor: ["SpaceLoader"],
    description: "Six dot-matrix scenes for a running job. Pass a percentage to track real work, or omit it for a continuous loop.",
    evidence: "proposed",
    evidenceNote: "Inspired by the CLI Space Loader Set on Vibrant.",
    states: ["Moon", "Eclipse", "Saturn", "Black hole", "Comet", "Landing", "done"],
    examples: [
      { file: "demo", title: "Space terminal", description: "Six journeys on one clock. Each finishes at 100% and holds before the next run." },
    ],
    a11y: ["Each progress bar exposes its label and percentage. Reduced motion holds a still pose while the value remains readable."],
    responsive: "The dot grid and text scale together with the available width.",
  },
  {
    slug: "ascii-scene",
    title: "ASCII scene",
    group: "Data display",
    manifest: "ascii-scene",
    propsFor: ["AsciiScene"],
    description: "Eleven small worlds drawn in type, from fireworks to a night desk in an open field. Every character is lit by the ones around it.",
    evidence: "proposed",
    evidenceNote: "Inspired by ASCII animation reels, photographs and short films. The drawing code is HeiGin's own. New to HeiGin UI.",
    states: ["fireworks", "snowfall", "ginkgo", "tree", "tree at a job's progress", "lily", "desk", "monitor", "knight", "crossing", "train", "lake", "reduced motion"],
    examples: [
      { file: "demo", title: "All the scenes", description: "Pick a scene, then watch what its light and wind do to the characters nearby." },
      { file: "import", title: "Import progress", description: "The tree is as tall as the import is done, with frost at the edge. It waits when the import does, and lights up when the last contact is in." },
    ],
    a11y: [
      "Hidden from assistive tech unless you give it an aria-label; then it is announced as an image, or as a progress bar when it has progress.",
      "Holds one still frame under prefers-reduced-motion, redrawn only when progress changes, and pauses off screen or in a background tab.",
      "The lamp dips twice every nine seconds, each firework flashes once and the crossing signal blinks once a second before it changes, but sparks and lake glints do twinkle. Use a calmer scene, such as the ginkgo or the knight, behind text.",
    ],
    responsive: "Fills its parent. Water, wires and snow run the full width; the subject keeps its shape and shrinks to fit narrow screens.",
  },
  {
    slug: "thinking-orb",
    title: "Thinking orb",
    group: "Data display",
    manifest: "thinking-orb",
    propsFor: ["ThinkingOrb"],
    description: "A dotted orb that shows what an agent is doing. Nine states, each its own animation, at avatar and inline-text sizes.",
    evidence: "proposed",
    evidenceNote:
      "Not in the live CRM yet. Wraps the MIT-licensed thinking-orbs package by Jakub Antalik, the web original that flutter_thinking_orbs is ported from.",
    states: ["working", "searching", "solving", "listening", "connecting", "weaving", "composing", "breathing", "shaping", "paused", "reduced motion"],
    playground: definePlayground({
      controls: {
        state: {
          type: "select",
          label: "State",
          options: ["working", "searching", "solving", "listening", "connecting", "weaving", "composing", "breathing", "shaping"],
          default: "searching",
        },
        size: { type: "select", label: "Size", options: ["64", "32", "20"], default: "64" },
        paused: { type: "boolean", label: "Paused", default: false },
      },
      render: (v) => (
        <React.Suspense fallback={<span style={{ display: "inline-block", width: Number(v.size), height: Number(v.size) }} />}>
          <LazyThinkingOrb state={v.state as ThinkingOrbState} size={Number(v.size) as 64 | 32 | 20} paused={Boolean(v.paused)} />
        </React.Suspense>
      ),
      code: (v) =>
        `import { ThinkingOrb } from "@heigin/ui";

<ThinkingOrb state=${q(String(v.state))}${v.size === "64" ? "" : ` size={${v.size}}`}${v.paused ? " paused" : ""} />`,
    }),
    examples: [
      { file: "states", title: "All nine states" },
      { file: "inline", title: "Inline with text", description: "At size 20 beside a status line. The text carries the meaning, so the orb is hidden from assistive tech." },
    ],
    a11y: [
      "Renders role=\"img\" with a label for the state (\"Searching…\"). Override it with label.",
      "Pass label={null} when visible text beside the orb already says what is happening.",
      "Shows a single still frame under prefers-reduced-motion.",
      "Pauses when scrolled offscreen or when the tab is hidden.",
    ],
  },
  {
    slug: "loader",
    title: "Loader",
    group: "Data display",
    manifest: "loader",
    propsFor: ["Loader"],
    description: "One loading indicator with a choice of style: the thinking orb (default) or a spinner. The agent components take the same choice through their loader prop.",
    evidence: "proposed",
    evidenceNote: "Not in the live CRM yet. Added so a product can pick one loading style and use it everywhere; Button keeps its own 16px spinner.",
    states: ["orb", "spinner", "sm / md / lg", "decorative (label null)"],
    playground: definePlayground({
      controls: {
        variant: { type: "select", label: "Style", options: ["orb", "spinner"], default: "orb" },
        size: { type: "select", label: "Size", options: ["sm", "md", "lg"], default: "lg" },
        label: { type: "text", label: "Label", default: "Loading deals" },
      },
      render: (v) => (
        <span style={{ display: "inline-flex", alignItems: "center", gap: 10, fontSize: 14 }}>
          <Loader variant={v.variant as LoaderVariant} size={v.size as "sm" | "md" | "lg"} label={null} />
          {v.label}
        </span>
      ),
      code: (v) =>
        `import { Loader } from "@heigin/ui";\n\n<Loader${v.variant === "orb" ? "" : ` variant=${q(v.variant)}`}${v.size === "md" ? "" : ` size=${q(v.size)}`} label=${q(v.label)} />`,
    }),
    examples: [{ file: "styles", title: "Both styles, every size" }],
    a11y: [
      "Renders role=\"status\" with its label, in either style.",
      "Pass label={null} when visible text beside it already says what is loading.",
      "The orb shows a still frame under reduced motion; the spinner slows down.",
    ],
  },
  {
    slug: "heigin-mark",
    title: "HeiGin mark",
    group: "Data display",
    manifest: "heigin-mark",
    propsFor: ["HeiGinMark"],
    description: "The HeiGin mark, two offset bars, on its accent tile or bare in the text colour. The agent components use it as the default agent icon.",
    evidence: "observed",
    evidenceNote: "The same mark as the HeiGin CRM and this site's header.",
    states: ["tile", "bare (currentColor)", "decorative", "named"],
    playground: definePlayground({
      controls: {
        size: { type: "select", label: "Size", options: ["16", "24", "40", "64"], default: "40" },
        tile: { type: "boolean", label: "Tile", default: true },
      },
      render: (v) => <HeiGinMark size={Number(v.size)} tile={v.tile} title="HeiGin" />,
      code: (v) => `import { HeiGinMark } from "@heigin/ui";\n\n<HeiGinMark size={${v.size}}${v.tile ? "" : " tile={false}"} title="HeiGin" />`,
    }),
    examples: [{ file: "uses", title: "Tile, bare and with the wordmark" }],
    a11y: [
      "Decorative by default (aria-hidden) for when the word HeiGin sits beside it.",
      "Pass title to name it; it then renders role=\"img\".",
    ],
  },
  {
    slug: "type-motion",
    title: "Type motion",
    group: "Data display",
    manifest: "type-motion",
    propsFor: ["TypeMotion"],
    description: "A headline whose letters turn into artwork under the pointer. Eight effects: lens, pop, shuffle, word, bubble, swell, sticker and burst. Bring your own artwork or use HeiGin's.",
    evidence: "proposed",
    evidenceNote: "Not in the live CRM. For marketing pages and empty states. Ships with HeiGin orbs, symbols and the mark; the docs demo also shows real service logos and Fluent 3D objects.",
    states: ["resting", "lens", "pop", "shuffle", "word", "bubble", "swell", "sticker", "burst", "reduced motion"],
    playground: definePlayground({
      controls: {
        text: { type: "text", label: "Text", default: "Agents that ship" },
        effect: { type: "select", label: "Effect", options: ["lens", "pop", "shuffle", "word", "bubble", "swell", "sticker", "burst"], default: "lens" },
        tilt: { type: "boolean", label: "Tilt", default: false },
      },
      render: (v) => <TypeMotion text={v.text} effect={v.effect as TypeMotionEffect} tilt={v.tilt} as="h2" style={{ fontSize: 64 }} />,
      code: (v) => `import { TypeMotion } from "@heigin/ui";\n\n<TypeMotion text=${q(v.text)}${v.effect === "lens" ? "" : ` effect=${q(v.effect)}`}${v.tilt ? " tilt" : ""} />`,
    }),
    examples: [{ file: "artwork", title: "Artwork and effects", description: "Hover the headline. The 3D objects (Microsoft Fluent Emoji, MIT) load from a CDN in this demo only." }],
    a11y: [
      "The headline keeps its text as an accessible name; the letter spans and artwork are hidden from assistive tech.",
      "Effects are pointer decoration only; nothing is lost for keyboard or screen reader users.",
      "Under reduced motion letters swap without animating and bubble, burst and sticker are off.",
    ],
    responsive: "Size it with font-size; artwork scales with the type. Touch drags across the text trigger the same effects.",
  },
  {
    slug: "storage-scanner",
    title: "Storage scanner",
    group: "Data display",
    manifest: "storage-scanner",
    propsFor: ["StorageScanner"],
    description:
      "A storage meter for a disk or a workspace: the total used, a bar of colourful dot-matrix segments, one per category, and a footer that suggests what to clear. While scanning the bar grows behind a glowing edge; while clearing, sparks fly off the segment as it shrinks.",
    evidence: "proposed",
    evidenceNote: "Not in the live CRM. Meant for workspace storage in settings, or any disk or quota view. You pass the sizes as they're counted; the component eases between them.",
    states: ["scanning (glowing edge, current path)", "ready (space available)", "category hovered, focused or picked", "suggestion", "clearing (sparks, busy button)", "freed", "nothing to clear", "reduced motion (still dots)"],
    examples: [
      {
        file: "scan",
        title: "Scan and clean up",
        description: "A sample workspace: it scans, then offers to delete old exports and empty the trash. Hover or tap a category to read what's in it. Rescan starts over.",
      },
    ],
    a11y: [
      "A <section> named by label (\"Storage\" by default). The bar is a meter whose value text reads like \"357.8 GB of 512 GB used\"; it is aria-busy while scanning or clearing.",
      "Each category is a button named by its label and size, with its detail as the description. Focus or hover lights its segment; Enter or a click keeps it lit (aria-pressed), which is also how touch reads the details.",
      "A hidden status line announces \"Calculating\", the clean-up in progress, then the total once ready. The changing path and the counting numbers are not announced.",
      "The footer message is a polite live region, so a new suggestion is read out. Its button shows a spinner and ignores clicks while clearing.",
      "Under reduced motion the bar jumps to each size, the dots stop twinkling and no sparks are drawn.",
    ],
    responsive: "The card fills its container. The legend runs three columns, two below 600px and one below 300px; below 440px the bar is shorter, details wrap onto a second line and the footer button moves under its message.",
  },
  {
    slug: "dotted-chart",
    title: "Dotted chart",
    group: "Data display",
    manifest: "dotted-chart",
    propsFor: ["DottedChart"],
    description: "A halftone chart with an iridescent sweep across area, line, bar, pie and radar views.",
    evidence: "proposed",
    evidenceNote: "Inspired by Matt’s dotted analytics chart on Vibrant Design. This interaction is new to HeiGin UI.",
    states: ["area", "line", "bar", "pie", "radar", "inspect", "empty"],
    examples: [{ file: "demo", title: "Workspace activity", description: "Switch views or replay the sweep. Move across the plot to inspect the values." }],
    a11y: ["Use the arrow keys to inspect values or Home and End to jump to either edge. A text equivalent follows the plot.", "Respects reduced motion preferences."],
    responsive: "The plot scales to its container and the legend wraps.",
  },
  {
    slug: "deploy-status-card",
    title: "Deploy status card",
    group: "Data display",
    manifest: "deploy-status-card",
    propsFor: ["DeployStatusCard"],
    description:
      "A stacked dark terminal deployment card with an animated LED dot-matrix progress well, monospace timestamped build logs, depth-layered ancestor strips and a completion duration summary.",
    evidence: "proposed",
    evidenceNote:
      "Not in the live CRM. Rebuilt from a vibrant.design reference by stoic for build pipelines, agent deployments and multi-stage background jobs. Uses HeiGin Inter and mono tokens with zero extra dependencies.",
    states: [
      "initializing (cyan dot matrix)",
      "cloning (indigo)",
      "installing (pink)",
      "building (amber)",
      "deploying (emerald)",
      "failed (crimson border glow & glitch matrix)",
      "deployed (duration summary pills)",
      "reduced motion (static dot matrix)",
    ],
    examples: [
      {
        file: "pipeline",
        title: "Interactive deployment pipeline",
        description:
          "Steps through every build phase while stacking completed cards above the active card. Check 'Fail the build next time' and click Redeploy to see the crimson failure state.",
      },
    ],
    a11y: [
      "Renders a named <section> with an accessible progressbar exposing aria-valuenow and aria-valuetext for the active phase.",
      "A polite status live region announces phase transitions, failures and completion without spamming per-frame ticks.",
      "The dot-matrix canvas is decorative (aria-hidden), pauses off screen and paints a static progress frame under prefers-reduced-motion.",
    ],
    responsive: "Fills its container up to 440px. Long terminal logs truncate with an ellipsis and summary pills wrap cleanly on narrow screens.",
  },
  {
    slug: "segmented-chart",
    title: "Segmented chart",
    group: "Data display",
    manifest: "segmented-chart",
    propsFor: ["SegmentedChart"],
    description:
      "A minimal dark time-series chart with glowing smooth spline curves, diamond-capped milestone markers, hover scrubbing with a white date capsule, and sharp-cornered click-and-drag range selection that computes live percentage deltas.",
    evidence: "proposed",
    evidenceNote:
      "Not in the live CRM. Rebuilt from a vibrant.design reference by Matt (@uixmat) for analytics and revenue trend inspection. Uses HeiGin typography, tabular numerals and sharp 0px range overlays matching the reference.",
    states: [
      "resting (glowing splines + diamond milestones)",
      "hover scrubbing (crosshair, tooltip, date capsule)",
      "milestone annotation row",
      "drag range selection (sharp 0px dashed band + delta badge)",
      "replay draw-in",
      "keyboard navigation",
      "reduced motion",
    ],
    examples: [
      {
        file: "revenue",
        title: "Revenue vs. costs with drag selection",
        description:
          "Hover across the curves to scrub dates and inspect the Pricing change milestone, drag horizontally to measure a percentage delta, or click the top-left replay icon.",
      },
    ],
    a11y: [
      "The plot region is keyboard focusable: Left/Right arrows scrub through points, Shift + arrows select a range, and Escape clears selection.",
      "A polite status live region announces the active date, formatted series values, milestone name and selected range percentage delta.",
      "Curve draw-in animation is disabled under prefers-reduced-motion.",
    ],
    responsive: "Fluid SVG viewBox scales cleanly across desktop and mobile widths; the hover tooltip flips sides automatically near the right edge.",
  },
  {
    slug: "workflow-canvas",
    title: "Workflow canvas",
    group: "Data display",
    manifest: "workflow-canvas",
    propsFor: ["WorkflowCanvas"],
    description:
      "An interactive dark dot-grid node canvas for wiring AI pipelines: draggable node cards, cubic Bezier wires, jagged magnetic electric snap arcs when approaching target ports, coloured border-beam pulses on connection, and live input readiness state.",
    evidence: "proposed",
    evidenceNote:
      "Not in the live CRM. Rebuilt from a vibrant.design reference by Omerico for visual agent pipelines and generative workflows. Pure React + SVG with zero external node-graph dependencies.",
    states: [
      "unconnected (awaiting inputs)",
      "dragging wire",
      "magnetic electric arc snap",
      "connected (neon wires + matching checkmarks + target border pulse)",
      "all inputs ready",
      "unplug & re-wire",
      "draggable nodes",
      "reduced motion",
    ],
    examples: [
      {
        file: "pipeline",
        title: "AI pipeline wiring",
        description:
          "Drag the Sampler output port toward Processing to trigger the magnetic electric arc snap and border pulse, drag node headers to rearrange the graph, or click a connected input port to unplug it.",
      },
    ],
    a11y: [
      "Every input and output port is a named button so keyboard users can select an output port with Enter/Space and connect or unplug any input port without a mouse.",
      "A polite live region announces every connection and disconnection.",
      "Under prefers-reduced-motion, electric arc crackle and border pulse animations settle cleanly.",
    ],
    responsive: "Fixed-height scrollable canvas stage sized to fit desktop and tablet viewports; node positions clamp inside the stage bounds while dragging.",
  },
  {
    slug: "border-beam",
    title: "Border beam",
    group: "Data display",
    manifest: "border-beam",
    propsFor: ["BorderBeam"],
    description:
      "A mood-adaptive border beam that traces any card, prompt box or pill with a dithered pixel matrix or smooth glowing arc. Shifts colour, speed and dither scatter across emotional states, optionally adapts live from pointer kinematics, and disperses into fading sparks on completion.",
    evidence: "proposed",
    evidenceNote:
      "Not in the live CRM. Rebuilt from a vibrant.design reference by Jakub Antalik for AI prompt surfaces, generation status pills and live agent cards. Zero external dependencies.",
    states: [
      "dither variant (4x4 Bayer pixel matrix)",
      "smooth variant (continuous glowing stroke)",
      "moods (neutral, calm, focused, excited, frustrated)",
      "adaptive pointer tracking",
      "idle shimmer",
      "completed dispersal burst",
      "overlay mode (no children)",
      "paused",
      "reduced motion (still frame)",
    ],
    playground: definePlayground({
      controls: {
        variant: { type: "select", label: "Variant", options: ["dither", "smooth"], default: "dither" },
        mood: { type: "select", label: "Mood", options: ["neutral", "calm", "focused", "excited", "frustrated"], default: "neutral" },
        state: { type: "select", label: "State", options: ["active", "idle", "completed"], default: "active" },
        paused: { type: "boolean", label: "Paused", default: false },
      },
      render: (v) => (
        <div style={{ background: "#050507", padding: "36px 52px", minWidth: 280, borderRadius: 14, display: "grid", placeItems: "center" }}>
          <BorderBeam
            variant={v.variant as BorderBeamVariant}
            mood={v.mood as BorderBeamMood}
            state={v.state as BorderBeamState}
            paused={Boolean(v.paused)}
            radius={9999}
            theme="dark"
            inline
          >
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                height: 44,
                padding: "0 26px",
                borderRadius: 9999,
                background: "#161618",
                border: "1px solid rgb(255 255 255 / 0.08)",
                color: "#f4f4f5",
                fontSize: 14,
                fontWeight: 500,
              }}
            >
              {v.state === "completed" ? "Completed" : v.state === "idle" ? "Ready" : "Generating…"}
            </span>
          </BorderBeam>
        </div>
      ),
      code: (v) =>
        `import { BorderBeam } from "@heigin/ui";\n\n<BorderBeam${v.variant === "dither" ? "" : ` variant=${q(String(v.variant))}`}${v.mood === "neutral" ? "" : ` mood=${q(String(v.mood))}`}${v.state === "active" ? "" : ` state=${q(String(v.state))}`}${v.paused ? " paused" : ""} radius={9999} inline>\n  <button type="button">${v.state === "completed" ? "Completed" : v.state === "idle" ? "Ready" : "Generating…"}</button>\n</BorderBeam>`,
    }),
    examples: [
      {
        file: "adaptive",
        title: "Mood-adaptive prompt card",
        description:
          "Shake your cursor or click rapidly to drive the live score from neutral toward frustrated, or pick a mood directly. Click Generating… to watch the beam disperse into dither sparks.",
      },
      {
        file: "surfaces",
        title: "Cards, pills and variants",
        description:
          "Wraps dark capsules and toolbars as well as standard light or dark HeiGin cards, reading each container's border radius and surface brightness automatically.",
      },
    ],
    a11y: [
      "Both canvases are decorative (aria-hidden) with pointer-events: none, so focus order, hover states and click targets inside the wrapped element are untouched.",
      "When rendered without children (overlay mode), the root wrapper itself carries aria-hidden.",
      "Do not rely on mood colour alone to communicate errors or progress; pair it with visible status text.",
      "Pauses automatically when scrolled off screen or in a background tab, and paints a single crisp still frame under prefers-reduced-motion.",
    ],
    responsive: "Tracks its wrapped container via ResizeObserver, including expanding textareas and full-width cards. Use inline for pills and compact buttons.",
  },

  // ───────────── Overlays
  {
    slug: "dialog",
    title: "Dialog",
    group: "Overlays",
    manifest: "dialog",
    propsFor: ["DialogContent"],
    description: "Modal window for focused tasks such as short forms. Prefer a Drawer for record details.",
    evidence: "observed",
    evidenceNote: "New Task dialog: 480px, 1px border, 10px radius, popover shadow, scrim rgb(0 0 0 / .2), header 48px with 14px/500 title and bottom border, 28px close button, body gap 16px, right-aligned footer without divider; bottom sheet below 768px. Focus moves to the first field; Escape closes and returns focus.",
    states: ["closed", "open", "with form", "scrolling body"],
    playground: definePlayground({
      controls: {
        title: { type: "text", label: "Title", default: "Create lead" },
        description: { type: "text", label: "Description", default: "Leads are assigned by your round-robin rule." },
        size: { type: "select", label: "Size", options: ["sm", "md", "lg"], default: "md" },
      },
      render: (v) => (
        <Dialog>
          <DialogTrigger render={<Button variant="secondary" size="sm" />}>Open dialog</DialogTrigger>
          <DialogContent
            title={v.title}
            description={v.description || undefined}
            size={v.size as "sm" | "md" | "lg"}
            footer={<><DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose><Button>Confirm</Button></>}
          >
            <p style={{ margin: 0, fontSize: 13, color: "var(--hg-color-muted)" }}>Dialog body content goes here.</p>
          </DialogContent>
        </Dialog>
      ),
      code: (v) =>
        `import { Button, Dialog, DialogClose, DialogContent, DialogTrigger } from "@heigin/ui";\n\n<Dialog>\n  <DialogTrigger render={<Button />}>Open</DialogTrigger>\n  <DialogContent\n    title=${q(v.title)}${v.description ? `\n    description=${q(v.description)}` : ""}${v.size !== "md" ? `\n    size=${q(v.size)}` : ""}\n    footer={<>\n      <DialogClose render={<Button variant="secondary" />}>Cancel</DialogClose>\n      <Button>Confirm</Button>\n    </>}\n  >\n    …\n  </DialogContent>\n</Dialog>`,
    }),
    examples: [{ file: "form", title: "Create lead form", description: "The footer submit button is linked to the form with the form attribute." }],
    a11y: [
      "role=\"dialog\" with aria-modal, labelled by the title and described by the description.",
      "Focus moves inside and is trapped.",
      "Escape and backdrop click close it; focus returns to the trigger.",
      "Page scroll is locked while open.",
    ],
    responsive: "Width is min(480px, 100vw − 32px). Footer buttons stretch below 768px.",
  },
  {
    slug: "alert-dialog",
    title: "Alert dialog",
    group: "Overlays",
    manifest: "alert-dialog",
    propsFor: ["AlertDialog"],
    description: "Confirmation for destructive or consequential actions. Supports async confirm with a loading state.",
    evidence: "inferred",
    evidenceNote: "Destructive confirmations are needed for quotes and records. Built from the observed dialog surface and danger tokens.",
    states: ["closed", "open", "confirming (loading)", "danger"],
    playground: definePlayground({
      controls: {
        title: { type: "text", label: "Title", default: "Delete this lead?" },
        description: { type: "text", label: "Description", default: "This action cannot be undone." },
        tone: { type: "select", label: "Tone", options: ["default", "danger"], default: "danger" },
      },
      render: (v) => (
        <AlertDialog
          trigger={<Button variant="danger" size="sm">Delete</Button>}
          title={v.title}
          description={v.description}
          tone={v.tone as "default" | "danger"}
          onConfirm={() => {}}
        />
      ),
      code: (v) =>
        `import { AlertDialog, Button } from "@heigin/ui";\n\n<AlertDialog\n  trigger={<Button variant="danger" size="sm">Delete</Button>}\n  title=${q(v.title)}\n  description=${q(v.description)}${v.tone !== "default" ? `\n  tone=${q(v.tone)}` : ""}\n  onConfirm={handleDelete}\n/>`,
    }),
    examples: [{ file: "basic", title: "Cancel a quote", description: "Demo only — nothing is sent." }],
    a11y: [
      "role=\"alertdialog\".",
      "Initial focus goes to Cancel, so Enter never confirms by accident.",
      "Clicking outside does not dismiss it.",
      "Cancel is disabled while the confirm action runs.",
    ],
  },
  {
    slug: "drawer",
    title: "Drawer",
    group: "Overlays",
    manifest: "drawer",
    propsFor: ["DrawerContent"],
    description: "Edge-anchored modal panel: right for record details, left for mobile navigation, bottom for mobile sheets.",
    evidence: "observed",
    evidenceNote: "Production keyframes: drawerIn (220ms, cubic-bezier(.2,.8,.2,1)) at width min(360px, 100vw − 48px); navDrawerIn (200ms) at min(300px, 85vw); sheetIn (200ms) with 10px top radius.",
    states: ["closed", "open right", "open left", "open bottom"],
    playground: definePlayground({
      controls: {
        title: { type: "text", label: "Title", default: "Lead details" },
        side: { type: "select", label: "Side", options: ["right", "left", "bottom"], default: "right" },
      },
      render: (v) => (
        <Drawer>
          <DrawerTrigger render={<Button variant="secondary" size="sm" />}>Open drawer</DrawerTrigger>
          <DrawerContent title={v.title} side={v.side as "right" | "left" | "bottom"}>
            <p style={{ margin: 0, fontSize: 13, color: "var(--hg-color-muted)" }}>Drawer body content goes here.</p>
          </DrawerContent>
        </Drawer>
      ),
      code: (v) =>
        `import { Button, Drawer, DrawerContent, DrawerTrigger } from "@heigin/ui";\n\n<Drawer>\n  <DrawerTrigger render={<Button />}>Open</DrawerTrigger>\n  <DrawerContent title=${q(v.title)}${v.side !== "right" ? ` side=${q(v.side)}` : ""}>\n    …\n  </DrawerContent>\n</Drawer>`,
    }),
    examples: [{ file: "basic", title: "Lead details and bottom sheet" }],
    a11y: ["Same focus management as Dialog.", "The title is required as the accessible name."],
  },
  {
    slug: "popover",
    title: "Popover",
    group: "Overlays",
    manifest: "popover",
    propsFor: ["PopoverContent"],
    description: "Non-modal floating panel for small interactive content such as filters.",
    evidence: "inferred",
    evidenceNote: "Shares the production popover surface and motion.",
    states: ["closed", "open"],
    playground: definePlayground({
      controls: {
        title: { type: "text", label: "Title", default: "Filters" },
        side: { type: "select", label: "Side", options: ["top", "bottom", "left", "right"], default: "bottom" },
        align: { type: "select", label: "Align", options: ["start", "center", "end"], default: "start" },
      },
      render: (v) => (
        <Popover>
          <PopoverTrigger render={<Button variant="secondary" size="sm" />}>Open popover</PopoverTrigger>
          <PopoverContent title={v.title} side={v.side as "top" | "bottom" | "left" | "right"} align={v.align as "start" | "center" | "end"}>
            <p style={{ margin: 0, fontSize: 13, color: "var(--hg-color-muted)" }}>Popover content goes here.</p>
          </PopoverContent>
        </Popover>
      ),
      code: (v) =>
        `import { Button, Popover, PopoverContent, PopoverTrigger } from "@heigin/ui";\n\n<Popover>\n  <PopoverTrigger render={<Button />}>Filters</PopoverTrigger>\n  <PopoverContent${v.title ? ` title=${q(v.title)}` : ""}${v.side !== "bottom" ? ` side=${q(v.side)}` : ""}${v.align !== "start" ? ` align=${q(v.align)}` : ""}>\n    …\n  </PopoverContent>\n</Popover>`,
    }),
    examples: [{ file: "basic", title: "Filters" }],
    a11y: ["Labelled by its title.", "Focus moves in on open; Escape closes it and returns focus to the trigger."],
  },
  {
    slug: "tooltip",
    title: "Tooltip",
    group: "Overlays",
    manifest: "tooltip",
    propsFor: ["Tooltip"],
    description: "Short supplementary label on hover and focus. Never put essential or interactive content in a tooltip.",
    evidence: "proposed",
    evidenceNote: "No custom tooltips seen yet; production may rely on native title attributes. Dark tooltip styling is a proposal.",
    states: ["hidden", "visible"],
    playground: definePlayground({
      controls: {
        content: { type: "text", label: "Content", default: "Edit this record" },
        side: { type: "select", label: "Side", options: ["top", "bottom", "left", "right"], default: "top" },
      },
      render: (v) => (
        <TooltipProvider>
          <Tooltip content={v.content} side={v.side as "top" | "bottom" | "left" | "right"}>
            <IconButton label="Edit" icon={<Pencil strokeWidth={1.6} />} />
          </Tooltip>
        </TooltipProvider>
      ),
      code: (v) =>
        `import { Tooltip, TooltipProvider, IconButton } from "@heigin/ui";\n\n<TooltipProvider>\n  <Tooltip content=${q(v.content)}${v.side !== "top" ? ` side=${q(v.side)}` : ""}>\n    <IconButton label="Edit" icon={<Pencil />} />\n  </Tooltip>\n</TooltipProvider>`,
    }),
    examples: [{ file: "basic", title: "Icon hints" }],
    a11y: ["Shown on keyboard focus as well as hover; Escape dismisses it.", "Not a substitute for an accessible name — IconButton still needs its label."],
  },
  {
    slug: "toast",
    title: "Toast",
    group: "Overlays",
    manifest: "toast",
    propsFor: ["ToastProvider"],
    description: "Brief, non-blocking feedback after an action, with an optional single action such as Undo.",
    evidence: "inferred",
    evidenceNote: "Production toast stack is fixed bottom-right (20px inset) at z-index 200 with 8px gaps; no toast was triggered during inspection.",
    states: ["neutral", "success", "warning", "danger", "with action", "persistent"],
    playground: definePlayground({
      controls: {
        tone: { type: "select", label: "Tone", options: ["neutral", "success", "warning", "danger", "info"], default: "success" },
        title: { type: "text", label: "Title", default: "Lead created" },
        description: { type: "text", label: "Description", default: "Asha Rao was added to New." },
      },
      render: (v) => (
        <ToastProvider>
          <ToastDemo tone={v.tone} title={v.title} description={v.description} />
        </ToastProvider>
      ),
      code: (v) =>
        `import { useToast } from "@heigin/ui";\n\nconst { toast } = useToast();\n\ntoast({\n  title: ${q(v.title)},${v.description ? `\n  description: ${q(v.description)},` : ""}\n  tone: ${q(v.tone)},\n});`,
    }),
    examples: [{ file: "basic", title: "Feedback" }],
    a11y: [
      "Danger toasts are announced assertively; the rest politely.",
      "Toasts pause while hovered or focused.",
      "F6 moves focus to the toast region.",
      "Persistent errors should use timeout 0.",
    ],
    responsive: "Bottom-right on desktop; bottom-centre and full width (minus 32px) on mobile.",
  },
  {
    slug: "workspace-switcher",
    title: "Workspace switcher",
    group: "Navigation",
    manifest: "workspace-switcher",
    propsFor: ["WorkspaceSwitcher"],
    description:
      "Sidebar switcher for users with access to more than one HeiGin workspace. Picks a tenant without signing out and re-entering a subdomain. Pass the current workspace plus the user's owned and external workspaces; the component handles search, grouping and the New workspace / View all actions.",
    evidence: "proposed",
    evidenceNote:
      "The CRM app signs the user into one subdomain at a time, so multi-tenant users would otherwise log out and sign back in to switch. This sits at the top of the sidebar so switching is one click.",
    states: ["closed", "open with search", "owned only", "with external"],
    playground: definePlayground({
      controls: {
        currentId: { type: "select", label: "Active workspace", options: ["specialized", "trek", "canyon"], default: "specialized" },
        includeExternal: { type: "boolean", label: "Show external workspaces", default: true },
      },
      render: (v) => {
        const owned: Workspace[] = [{ id: "specialized", name: "specialized.com", initials: "S", accent: "#dc2626" }];
        const external: Workspace[] = v.includeExternal
          ? [
              { id: "trek", name: "trekbikes.com", initials: "T", accent: "#64748b" },
              { id: "canyon", name: "canyon.com", initials: "C", accent: "#64748b" },
            ]
          : [];
        const all = [...owned, ...external];
        const current = all.find((w) => w.id === v.currentId) ?? owned[0]!;
        return (
          <div style={{ width: 240, padding: 12, background: "var(--hg-color-sidebar)", border: "1px solid var(--hg-color-border)", borderRadius: 8 }}>
            <WorkspaceSwitcher
              current={current}
              owned={owned}
              external={external}
              onSelect={() => {}}
              onNew={() => {}}
              onViewAll={() => {}}
            />
          </div>
        );
      },
      code: () =>
        `import { WorkspaceSwitcher, type Workspace } from "@heigin/ui";\n\nconst owned: Workspace[] = [\n  { id: "specialized", name: "specialized.com", initials: "S", accent: "#dc2626" },\n];\nconst external: Workspace[] = [\n  { id: "trek",   name: "trekbikes.com", initials: "T", accent: "#64748b" },\n  { id: "canyon", name: "canyon.com",   initials: "C", accent: "#64748b" },\n];\n\n<WorkspaceSwitcher\n  current={owned[0]}\n  owned={owned}\n  external={external}\n  onSelect={(ws) => navigateTo(ws)}\n  onNew={() => router.push("/workspaces/new")}\n  onViewAll={() => router.push("/workspaces")}\n/>`,
    }),
    examples: [{ file: "sidebar", title: "In a sidebar rail" }],
    a11y: [
      "The trigger is a labelled button; the popup is a listbox and each row is an option whose aria-selected reflects the active workspace.",
      "The search input is autofocused when the popup opens and only appears once the combined list crosses the search threshold.",
    ],
    responsive: "Trigger fills its sidebar width; popup is at most 320px wide and 320px tall, scrolling internally when the list is long.",
  },
];

export const findComponentDoc = (slug: string) => componentDocs.find((d) => d.slug === slug);
