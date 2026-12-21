# ROADMAP.md — RENO.EXE

## Project Status

**Project:** RENO.EXE — THE LAST DEVELOPER

**Current status:** PHASE 0 COMPLETE — AWAITING APPROVAL GATE (0.8)

**Target:** Functional and visually polished MVP.

**Development mode:** Supervised autonomous development.

**Priority:** Complete the MVP without unnecessary scope expansion.

---

# PHASE 0 — PROJECT DEFINITION

**Status:** AWAITING HUMAN APPROVAL (gate 0.8)

The objective is to establish the technical, visual and functional foundations before implementation.

### Tasks

- [x] 0.1 Analyze project requirements. *(Informe de análisis de Fase 0, conversación 2026-12-21)*
- [x] 0.2 Propose the technical architecture. *(Informe §3; decisiones D-001…D-005, D-008)*
- [x] 0.3 Define the application structure. *(Informe §4; D-008)*
- [x] 0.4 Define the narrative data model. *(SPEC.md §5.1; D-007 — modelo refinado)*
- [x] 0.5 Define the visual design system. *(DESIGN_SYSTEM.md; D-013)*
- [x] 0.6 Define the initial narrative structure. *(NARRATIVE.md; D-009, D-010)*
- [x] 0.7 Identify technical risks and dependencies. *(Informe §10)*
- [ ] 0.8 Present the complete proposal for human approval. *(DECISIONS.md gate — BLOQUEA la Fase 1)*

**Approval gate:** No application implementation before the architecture, visual direction and initial narrative structure are approved.

**Pending human approvals:** D-001…D-010 y D-013 (ver DECISIONS.md); D-011 (contenido profesional real) y D-012 (artwork definitivo) permanecen BLOCKED para fases posteriores.

---

# PHASE 1 — PROJECT FOUNDATION

**Status:** PENDING

### Tasks

- [ ] 1.1 Initialize the Next.js application.
- [ ] 1.2 Configure TypeScript.
- [ ] 1.3 Configure styling and global fonts.
- [ ] 1.4 Establish the approved folder structure.
- [ ] 1.5 Configure linting and basic validation.
- [ ] 1.6 Establish reusable application layouts.
- [ ] 1.7 Verify the initial production build.

**Expected result:** A functional application foundation with no unnecessary dependencies.

---

# PHASE 2 — VISUAL INTERFACE

**Status:** PENDING

### Tasks

- [ ] 2.1 Build the Resistance HQ main environment.
- [ ] 2.2 Implement the main terminal interface.
- [ ] 2.3 Implement terminal typography and visual effects.
- [ ] 2.4 Build the character information panel.
- [ ] 2.5 Implement connection and surveillance indicators.
- [ ] 2.6 Implement the bottom command interface.
- [ ] 2.7 Adapt the interface to mobile devices.
- [ ] 2.8 Validate visual consistency.

**Expected result:** A complete visual interface using provisional character artwork.

---

# PHASE 3 — NARRATIVE ENGINE

**Status:** PENDING

### Tasks

- [ ] 3.1 Define the narrative data structures.
- [ ] 3.2 Implement dialogue rendering.
- [ ] 3.3 Implement interactive choices.
- [ ] 3.4 Implement narrative state management.
- [ ] 3.5 Implement persistent consequences between chapters.
- [ ] 3.6 Implement conditional narrative transitions.
- [ ] 3.7 Implement multiple endings.
- [ ] 3.8 Test narrative consistency and state transitions.

**Expected result:** A functional branching narrative independent of the visual components.

---

# PHASE 4 — CHARACTER INTEGRATION

**Status:** PENDING

### Tasks

- [ ] 4.1 Integrate approved Reno artwork.
- [ ] 4.2 Implement Reno dialogue and character presentation.
- [ ] 4.3 Integrate approved SKYNET artwork and visual identity.
- [ ] 4.4 Implement SKYNET interventions.
- [ ] 4.5 Implement visual changes during character interactions.
- [ ] 4.6 Validate character consistency.

**Approval gate:** Definitive character artwork and important personality decisions require human approval.

**Expected result:** Both characters integrated into the narrative experience.

---

# PHASE 5 — PROFESSIONAL PORTFOLIO

**Status:** PENDING

### Tasks

- [ ] 5.1 Implement the professional profile.
- [ ] 5.2 Implement the CV section.
- [ ] 5.3 Implement project navigation.
- [ ] 5.4 Build reusable technical project presentations.
- [ ] 5.5 Integrate approved project information.
- [ ] 5.6 Implement skills and experience sections.
- [ ] 5.7 Implement contact information.
- [ ] 5.8 Validate access to professional information without completing the story.

**Expected result:** A complete professional portfolio integrated into the narrative interface.

---

# PHASE 6 — NAVIGATION AND USER EXPERIENCE

**Status:** PENDING

### Tasks

- [ ] 6.1 Implement navigation commands.
- [ ] 6.2 Implement help and command discovery.
- [ ] 6.3 Implement navigation between portfolio sections.
- [ ] 6.4 Implement narrative continuation and progress recovery.
- [ ] 6.5 Validate keyboard navigation.
- [ ] 6.6 Validate mobile interactions.
- [ ] 6.7 Improve loading, error and empty states.

**Expected result:** A coherent and accessible user experience.

---

# PHASE 7 — QUALITY ASSURANCE

**Status:** PENDING

### Tasks

- [ ] 7.1 Run the complete test suite.
- [ ] 7.2 Validate the production build.
- [ ] 7.3 Test all narrative branches.
- [ ] 7.4 Validate persistent consequences.
- [ ] 7.5 Check desktop and mobile layouts.
- [ ] 7.6 Check accessibility and usability.
- [ ] 7.7 Fix identified defects.
- [ ] 7.8 Perform a final technical review.

**Expected result:** A stable and functional MVP.

---

# PHASE 8 — DEPLOYMENT AND DELIVERY

**Status:** PENDING

### Tasks

- [ ] 8.1 Prepare production configuration.
- [ ] 8.2 Review environment variables and secrets.
- [ ] 8.3 Prepare deployment instructions.
- [ ] 8.4 Present deployment options.
- [ ] 8.5 Obtain human approval before public deployment.
- [ ] 8.6 Deploy the approved version.
- [ ] 8.7 Document the final application architecture.

**Expected result:** A deployed and professionally presentable portfolio.

---

# AUTONOMOUS EXECUTION RULES

1. Execute tasks in dependency order.
2. Do not skip approval gates.
3. Do not implement tasks outside the approved scope.
4. A task may be divided into smaller implementation tasks when necessary.
5. Update task status after implementation and verification.
6. Never mark a task as completed without validating its result.
7. If a task is blocked, document the reason and continue only with independent approved tasks.
8. Keep Git changes small and traceable.
9. Maintain consistency with AGENTS.md.
10. Request human approval whenever a strategic decision is required.

## TASK STATUS DEFINITIONS

- PENDING: Not started.
- IN PROGRESS: Currently being implemented.
- BLOCKED: Waiting for information or approval.
- IMPLEMENTED: Code or documentation has been created.
- VERIFIED: Implementation has passed the relevant validation.
- APPROVED: Human approval has been received.

## CURRENT EXECUTION RULE

The project is currently at the PHASE 0 approval gate.

All Phase 0 documentation has been produced (SPEC.md, DESIGN_SYSTEM.md, NARRATIVE.md, DECISIONS.md).

No implementation is authorized until the approval gate 0.8 is completed (DECISIONS.md D-001…D-010, D-013).