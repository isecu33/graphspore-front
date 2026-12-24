# Components

Look here before building anything. Everything comes from `@mantine/core` with the look set in `src/ui/theme.ts`. `src/ui` only holds what Mantine lacks.

## From the prototype to components

| Prototype | Use |
| --- | --- |
| `.btn`, `.btn.go` | `Button`. Main action: `variant="filled"` |
| `.gear`, `.x`, `.btn.ic` | `ActionIcon` with `aria-label` |
| `.link` and links to other sites | `Anchor`, or `LinkList` for sources |
| `.note` | `Alert title="..."` |
| `.note.red` | `Alert color="danger" variant="light"` |
| `.never` | `Alert color="danger" variant="filled"` |
| `.tag` | `Badge`. Dangerous: `color="danger" variant="filled"` |
| `.seg` | `SegmentedControl`. For photos or 3D: `MediaModeControl` |
| `details` | `Accordion` with `Accordion.Item value`, `.Control`, `.Panel` |
| `dialog` | `Sheet` from `@/ui`, never `Drawer` |
| `.field select` | `Select label data` |
| `.ck` | `Switch label` |
| `ol.do` | `List type="ordered"` |
| `.sp` | `Paper`, with `Card` parts when it has a picture on top. `Paper` has no padding of its own: `p="md"` |
| `.chk` | `RowButton` |
| `.fit` | `Progress.Root` with `Progress.Section` (`accent`, and `--mantine-color-dimmed` for what does not fit), and the numbers in words |
| `.gal`, `.shot` | `MediaView mode="both"` |
| `.vs` | `SimpleGrid cols={2}` with `MediaView` |
| `.stack`, `section` | `Stack`, `Group`, `SimpleGrid` |
| Loading | `Skeleton` |
| `h1` | `title` of `ScreenLayout`. Others: `Title order` |
| `.vis` | `MediaView` |

## Custom ones, in `@/ui`

| Component | Prototype | Why Mantine is not enough | Built on |
| --- | --- | --- | --- |
| `AppFrame` | `#app`, `.bar`, `.top` | `AppShell` uses fixed bars across the window. This is one column with sticky bars. Only `src/app` uses it | `Box` |
| `BottomNav` | `.tabs` | No bottom navigation. `Tabs` are for panels in one page | `UnstyledButton` |
| `ScreenLayout` | `.scr`, `.act` | No screen with actions fixed in reach, safe area and focus on the new title | `Title`, `Box` |
| `ChoiceGroup` | `fieldset` | `Radio.Group` has no grid | `Radio.Group` |
| `ChoiceCard` | `.opt` | `Radio.Card` is an empty box: no picture, swatch or full row | `Radio.Card` |
| `MediaFrame` | `.vis` | `AspectRatio` and `Image` have no caption, corner action or 3D slot | `Box` |
| `StageTrack` | `.track` | `Stepper` needs room for its texts, and `Progress` has no stages | `UnstyledButton` |
| `DecisionTimeline` | `.g`, `.gn`, `.br` | `Timeline` has one straight line and no branches or headings | `UnstyledButton`, `Box` |
| `CandidateFan` | `.fan`, `.cands` | Nothing draws curves to several results | `UnstyledButton`, `Box` |
| `FactList` | `.ds` | `Table` does not fit 360px and has no states | `Box` |
| `Sheet` | `dialog` | `Drawer` needs an id in a stack, or Escape closes every open one. Also names the close button and can take the full height | `Drawer` |
| `Toast` | none | `Notification` has no place on the screen, action or end. For something done that can be undone, instead of asking first | `Notification` |
| `RowButton` | `.chk` | `Button` has one centred line. This is a row with two lines and an arrow | `UnstyledButton` |
| `ShadeStrip` | none | `ColorSwatch` is one colour. This is a range | `Box` |
| `ColumnStrip` | none | `SimpleGrid` neither swipes nor keeps the rows of its columns level | `Box` |
| `ZoomView` | none | Nothing zooms a picture | `Box`, `ActionIcon` |
| `LinkList` | `srcs()` | The same line of sources is in every screen | `Text`, `Anchor` |

All of them take `classNames`, `styles`, `ref` and style props such as `mt`. All texts are props.

```tsx
<ScreenLayout title header actions screenKey>            // screenKey: change it for each step, it scrolls up and focuses the title
<ChoiceGroup label value onChange columns={2}>           // value: string | null
  <ChoiceCard value label description media swatch fullWidth action detail />   // full row by default without media and swatch. action: a control in the corner that does not select. detail: under the card, over the whole row
<DecisionTimeline>
  <DecisionTimeline.Stage label pending onClick />
  <DecisionTimeline.Node label tag value note media status="default|conflict|unknown" onClick>
    <DecisionTimeline.Branch label description media danger onClick />
<CandidateFan aria-label items={[{ id, label, note, media, danger, weight }]} value onChange />   // weight 0 to 1
<FactList facts={[{ id, label, tag, value, notes: [], state: 'match|partial|conflict', stateLabel }]} />
<LinkList label links={[{ title, url }]} />
<Sheet opened onClose title closeLabel fullHeight>       // needs <Sheet.Stack> once around the app
<Toast title actionLabel onAction closeLabel onClose duration>
<RowButton label description onClick />
<ShadeStrip shades={['#fff']} label />
<ColumnStrip columns={[{ id, cells: [] }]} />            // same number of cells in each column
<ZoomView key src alt height zoomInLabel zoomOutLabel />
<MediaFrame height ratio caption captionPosition="overlay|below" action variant="surface|plain" />
<StageTrack stages={[{ id, label }]} value label onClick />
```

Colours: `c="dimmed"`, `c="accent"`, `c="danger"`. Red only for danger, always with words. An answer that does not fit a species (`conflict`) is not a danger, so it is bold and not red.

## Shared parts of features

`@/features/media`
```tsx
<MediaView mediaKey examplesKey lookAt mode="photo|3d|both" defaultMode="photo|3d" variant="stage|thumb" markModel height />   // markModel: writes "3D model" on a thumb that is one
<MediaModeControl mediaKeys={[...]} defaultMode />       // hides itself when there is nothing to choose
<PhotoExamples mediaKey examplesKey lookAt />            // all photos in a column, to compare
<MediaCreditsButton />                                   // photos and licences, takes Button props
useMediaKinds()(mediaKey, examplesKey)                   // { photo, model }
useHasMedia()(mediaKey)                                  // false: do not pass media to ChoiceCard, so that it takes its row
```
Leave `mode` out to follow the person's preference. `defaultMode` is `photo` for questions and `3d` for actions and the start. Use `variant="thumb"` in `ChoiceCard`, `DecisionTimeline` and `CandidateFan`.

Every photo on a stage opens larger with zoom and its links.

`@/features/compare`, for a step whose choices are hard to tell apart
```tsx
canCompare(choices)                                      // false while the content has no detail, shades, examples or mix-ups
<CompareButton onClick />                                // with `choice`, a small icon for that choice
<ComparePanel stepId choices openAt={null | ids} picked onChoose onClose />   // one id opens there, more than one side by side
```

`@/features/offline`
```tsx
<OfflineCard variant="short|full" />      // short: start screen. full: settings, with more photos and deleting
<ExternalLinks links label />             // LinkList that says when it needs a connection. Use it for every link to another site
<NeedsConnection />                       // the same words alone, beside other links
<NextTimeHint />                          // for errors of connection, when nothing is downloaded
useIsOnline()
```

`@/features/emergency`: `<EmergencyButton />`, takes Button props. For the start, the expert step, the settings and the candidates.

`@/features/results`, for everything that shows candidates or species
```tsx
useSpeciesText();        // { isPoisonous(id), withDanger(id) "Death cap (deadly)", withRegion({ speciesId, inRegion }) }
<DangerBadge danger />   // red only for deadly and poisonous
<SourceLinks sources />  // LinkList for API sources, says when a page is in another language
resultState(identification)   // 'some' | 'none' | 'tooFew' candidates
<TraitTag stepId />      // marks the step that settles a vital trait, such as the volva
KEY_TRAITS               // traits to check together, by genus. The candidates show them for each genus still possible
<UpdatingArea updating>  // covers results of the answers before the last change
```

`@/features/session`
```ts
const {
  answers, drafts,                     // answers that count, and choices picked but not saved yet
  doneActions, path,          // path: [{ kind: 'action' | 'answer', id }], only what still applies
  currentStep,                         // { kind: 'action' | 'question' | 'test', id, stage }. In the guide it is always one of these
  returnTo,                            // 'graph' | 'candidates' | null: the step was opened from there, so the button says "save and go back"
  isFinished,                          // nothing left to ask, whatever step is open
  testProgress, droppedAnswers,        // the shell already tells the person about dropped answers
  identification, isUpdating,          // undefined while loading and after an error. isUpdating: results of the answers before
  input,                               // for usePreview and useGraph
  atHome, setAtHome, continueAtHome,   // the print, see ARCHITECTURE.md
  hasProgress, restart, hasPrevious, restorePrevious, undoOffer, dismissUndo,
  begin, startPractice, pick, answer, completeAction, goTo, goToAction, back, openTab,   // they also change the page
  settings, updateSettings, error, retry,   // the shell already shows errors of `identify`
} = useSession();
answer(stepId, choice, { returnTo: 'graph' });           // "change my answer to this" in the graph
goTo(stepId, { returnTo: 'graph' });
<RestartButton />             // restarts at once. Shows nothing before there is progress. Takes Button props
<UndoNotice />                // once, in the shell
useSettings();   // { language, region, units, latinFirst, noKnife, noOvernight, askEverything, media }
useLabels();     // text, stepName, choice, species, speciesShort, speciesOther, danger, mixupDanger
```
Pass every API text through `labels.text()`: it changes centimetres to inches. Choice ids that every step takes: `unsure`, and `none` for tests. `labels.choice()` knows both.

`@/api`
```ts
useCatalog();   // content, question(id), test(id), answerStep(stepId), choices(stepId, answers), action, species, mixup, advice, stageName, regionName
usePreview(input, stepId, choice);   // choice null: does nothing
useGraph(input);
useMedia();
useOffline();   // { state, source, download(withLarge), cancel(), remove(), ... }. offlineStatus(state) says what to show
```
Use `catalog.choices(stepId, answers)` and not `question.choices`, because some do not apply after an earlier answer.

`@/i18n`: `useTranslation('guide')`, or `useTranslation(['guide', 'common'])` and then `t('common:retry')`. Keys must be texts or templates such as `` t(`reason.${reason}`) ``, so that `npm run i18n:check` can follow them.

## What the feature folders export
`StartScreen`, `GuideScreen`, `GraphScreen` and `CandidatesScreen` take no props. `SettingsDrawer` takes `opened` and `onClose`. The header with the stages, the navigation and the connection warning are in `src/app`: screens start at `ScreenLayout`.

## Tests
`render` from `@/test/render` for components. `renderApp(<GuideScreen />, { answers, doneActions, settings, at, path })` from `@/test/app` for features; it gives `session()` and `path()`. The fake API is in `src/test/server.ts`, its data in `src/test/fixtures`. jsdom has no WebGL, so there tests show photos only.
