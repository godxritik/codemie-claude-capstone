# TIME-26 — Design

## Attempted to locate and read requirements
- I attempted to access `docs/TIME-26/requirements.md` via available repository tools, but no repository/file access tools are available in this environment (only an empty `functions` tool namespace is exposed). I therefore cannot confirm the exact contents of the file.
- Fallback basis: I will draft the design based strictly on the requirements text previously provided in this conversation for TIME-26 (congratulations message when the last remaining “today” task is completed). Any additional details are explicitly marked as assumptions.

## 1) Goals, scope, and normalized requirements (from provided text)
### Goal
- Display a congratulations message when (and only when) a user marks the last remaining incomplete task for “today” as completed.

### In-scope
- Detect the state transition: `remaining_incomplete_today_tasks > 0`  -> `0`, at the moment of a completion action.
- Show message only on that transition.

### Out-of-scope (not specified)
- Message copy, animations, sounds/haptics
- Analytics/experimentation
- Push notifications
- User settings to disable

### Key functional requirements
- FR1: On task completion, determine whether this completion makes remaining incomplete “today” tasks equal zero.
- FR2: If the completed task is the last remaining incomplete “today” task, display message.
- FR3: If other incomplete “today” tasks remain, do not display.
- FR4: Merely viewing app must not display message.

### Open questions (tracked; design includes safe defaults)
- Q1: What is “today” (due date vs scheduled date vs list membership)?
- Q2: Presentation (toast/modal/banner)?
- Q3: Frequency (once per day vs every transition after uncomplete/re-complete)?

### Design assumptions (explicit)
- A1: There is an existing Task entity with fields to determine completion and “today-ness” (e.g., dueDate or scheduledDate) and existing UX to mark completion.
- A2: App already has a notion of “current user” and a local or remote source of truth for tasks.
- A3 (default, pending product decision): Message is non-blocking (toast/banner) and shows on every transition to “all today tasks completed” (i.e., if user uncompletes then completes again, it may show again). If “once per day” is required, see section 6.

## 2) System context
### Actors
- End user interacting with Task UI.

### Systems/components (existing or to be added)
- Task Data Source: local DB and/or backend API (existing).
- Task Domain Layer / Service: business logic around task state transitions (existing or new).
- UI Layer: task list + completion interaction (existing).
- Notification/UI Messaging component: shows toast/banner/modal (existing or new).

### Trigger
- User marks a task as completed.

## 3) Proposed architecture and component design
### 3.1 High-level approach
Implement “completion milestone” detection as a domain-level rule executed as part of the “mark task completed” use case. After the write succeeds, compute whether remaining incomplete “today” tasks is now zero; if yes, emit a one-time UI event that the UI layer renders as a congratulations message.

**Rationale**
- Keeps logic out of UI rendering paths (meets AC3).
- Ensures message is evaluated at the moment of completion (meets AC1/AC2).
- Works consistently across platforms (web/mobile) if domain layer is shared.

### 3.2 Responsibilities
**TaskCompletionUseCase (or similar)**
- Inputs: userId, taskId, completionState=true
- Steps:
  1) Persist task completion.
  2) Determine if task belongs to “today” (via TodayDefinition service).
  3) If not a “today” task: do nothing further (no congrats evaluation).
  4) If it is a “today” task: query count of incomplete “today” tasks for user.
  5) If count == 0: emit domain event `TodayTasksAllCompleted(userId, date)`.

**TodayDefinition service**
- Encapsulates rule for determining whether a task is a “today task”.
- Default implementation (assumption): `task.scheduledDate` equals `userLocalDateNow`.
- Must be configurable/replaceable once product confirms Q1.

**Domain Event Bus / UI Event bridge**
- Converts domain event to a UI-consumable transient event, e.g., `ShowCongratsMessage(date)`.
- Ensures the event is not re-fired on app view/navigation.

**UI Message Presenter**
- Receives `ShowCongratsMessage` and renders toast/banner/modal.
- Default (assumption): toast at bottom for 3–5 seconds, dismissible.

### 3.3 Interaction sequence (success case)
1) User taps “Complete” on last incomplete today task.
2) UI calls `TaskCompletionUseCase.complete(taskId)`.
3) Use case persists completion.
4) Use case queries `remainingIncompleteTodayCount(userId, todayDate)`.
5) Count returns 0.
6) Use case emits `TodayTasksAllCompleted(userId, todayDate)`.
7) UI receives event and shows congratulations message.

### 3.4 Interaction sequence (non-last completion)
Same as above, but count returns > 0, so no event, no message.

## 4) Data, persistence, and queries
### 4.1 Data model (minimal; avoid fabricating beyond requirement)
**Task**
- id
- userId (or ownerId)
- completed (boolean)
- completedAt (timestamp) (optional but commonly present; used for auditing)
- todayClassifier field(s): one of
  - scheduledDate (date) OR
  - dueDate (date) OR
  - list=TODAY

(Exact field depends on existing system; design only requires some way to determine “today”.)

### 4.2 Required query
- `remainingIncompleteTodayCount(userId, date)`: integer

Implementation options
- Local DB: `SELECT COUNT(*) FROM tasks WHERE userId=? AND completed=false AND isToday(task, date)=true`
- Backend: `GET /tasks?date=today&status=incomplete` -> count client-side, or a dedicated count endpoint.

Consistency requirement
- The count must reflect the state after marking the task complete.
- If using backend, prefer server-confirmed completion followed by server query/count, or an atomic server operation (see alternatives).

## 5) API contracts / integration points (abstract; adapt to existing APIs)
Because requirements do not specify backend, below are two compatible patterns. Choose the one matching current architecture.

### Pattern A: Client-side evaluation (works with existing task list data)
- After a successful completion mutation, re-evaluate local store and compute remaining incomplete today tasks.
- Requirements fit if local store is authoritative or quickly consistent.

### Pattern B: Backend-assisted evaluation (preferred for multi-device correctness)
- Endpoint: `PATCH /tasks/{taskId}`
  - body: `{ "completed": true }`
- After success, client calls:
  - `GET /tasks?scope=today&status=incomplete`
  - If response length == 0, show message.

(If server can provide an atomic response, even better; see Alternative 1.)

## 6) Frequency/idempotency controls
Default (assumption): show message whenever a completion action causes transition to “all today tasks completed”.

If product decides “once per day per user”:
- Add local/remote state: `lastCongratsShownDate` per user.
- On `TodayTasksAllCompleted` event:
  - if `lastCongratsShownDate == todayDate`: do nothing
  - else: show message and set `lastCongratsShownDate=todayDate`

Persistence options
- Client-only (simpler, but per-device; may re-show on other devices).
- Server-backed user preference/state (more consistent cross-device).

## 7) Edge cases and correctness rules
- Completing a non-today task: must not trigger evaluation/message.
- Completing a task when there were zero incomplete today tasks already:
  - Not possible if the task is today/incomplete; but may occur with races or stale UI. Ensure query is done after persistence and uses latest data.
- Zero tasks for today:
  - No completion trigger exists; therefore message will not appear (consistent with AC1–AC3).
- Timezone/day boundary:
  - “Today” should be computed in user’s locale/timezone (assumption). If backend defines today, ensure consistent definition across client/server.

## 8) Security, privacy, compliance
- No new PII introduced.
- Ensure task queries/mutations are scoped to authenticated userId.
- Do not log task content; only IDs and counts.

## 9) Observability
### Logging
- On completion action: log taskId, userId (or hashed), isTodayTask, remainingIncompleteTodayCount.
- On congrats shown: log event with date.

### Metrics
- Counter: `congrats_shown_total`
- Counter: `completion_actions_total`
- Derived rate: `congrats_shown_total / completion_actions_total`

### Tracing (if supported)
- Trace completion mutation + count query + UI event.

## 10) Error handling and resiliency
- If completion mutation fails: no evaluation, no message.
- If count query fails:
  - Safe behavior: do not show message (avoid false positives).
  - Optionally retry count query once with backoff.
- Offline mode:
  - If app supports offline completion, compute using local store; show message based on local truth (may be inconsistent cross-device; acceptable unless stated otherwise).

## 11) Performance considerations
- Use a COUNT query with indexed fields (userId, completed, today classifier).
- Avoid loading full task lists solely to compute the count.
- Debounce rapid toggles to prevent flicker (UI concern); business rule should handle every completion action deterministically.

## 12) Alternatives and trade-offs
### Alternative 1: Atomic backend operation (best correctness)
- Backend endpoint: `POST /tasks/{taskId}/complete`
- Response includes: `{ "remainingIncompleteToday": 0, "todayAllCompleted": true }`

**Pros**
- Strong correctness across devices, avoids extra query.
- Eliminates race conditions between completion and count.

**Cons**
- Requires backend change and definition of “today” server-side.

### Alternative 2: Pure client-side evaluation on local store (lowest effort)
- After marking complete locally, compute remaining incomplete today tasks from in-memory list.

**Pros**
- Minimal backend impact.

**Cons**
- Risk of stale data; may show message incorrectly if other device has incomplete tasks or local list is filtered/incomplete.

### Recommendation
- If multi-device correctness matters, choose Alternative 1.
- Otherwise, Pattern A/B with a post-write COUNT query is sufficient.

## 13) Delivery plan (phased)
### Phase 0: Clarifications (blocking decisions)
- Confirm definition of “today” (Q1).
- Confirm presentation pattern (Q2).
- Confirm frequency rule (Q3).

### Phase 1: Domain + data query implementation
- Implement TodayDefinition service.
- Implement remainingIncompleteTodayCount query.
- Integrate into TaskCompletionUseCase and emit TodayTasksAllCompleted.

### Phase 2: UI integration
- Implement UI event bridge.
- Implement message presenter (toast/banner/modal) and show on event.

### Phase 3: Hardening
- Add logging/metrics.
- Add race-condition tests and offline behavior handling.

## 14) Testing strategy and acceptance criteria traceability
### Unit tests (domain)
- When completing a today task and remaining count becomes 0 => event emitted (AC1).
- When completing a today task and remaining count > 0 => no event (AC2).
- When opening/viewing app without completion action => no event emitted (AC3).
- When completing non-today task => no event.

### Integration tests (data)
- Verify count query returns correct values for mixed today/non-today tasks.

### UI/E2E tests
- Mark last incomplete today task complete => message appears.
- Mark a non-last today task complete => message does not appear.
- Navigate around with incomplete tasks => message does not appear.

## 15) Items needing confirmation to finalize
- Exact “today” definition and timezone rule.
- UX presentation (component, duration, dismiss rules).
- Frequency (once per day vs per transition) and where to persist that state if needed.

## Approval gate
Approve this design draft for TIME-26? (Yes/No)
