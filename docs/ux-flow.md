# UX Flow

## Navigation Model

The application uses a SaaS dashboard layout after authentication:

- Sidebar: Dashboard, Upload, Documents, Settings.
- Top bar: current page title, user email, sign out.
- Main content: document cards, upload panel, review workspace, chat, report view.

## Primary Flow

1. User lands on the public landing page.
2. User clicks Sign in or Get started.
3. User signs up or logs in with Firebase Email/Password.
4. User lands on Dashboard.
5. User uploads a PDF, DOCX, or TXT file.
6. System stores the file and creates metadata.
7. User processes the document.
8. System indexes content with the Python RAG service.
9. User opens the document review page.
10. User runs summary, AI review, chat, report, or comparison actions.

## Upload Flow

- User selects or drags a supported file.
- UI validates type and displays selected file details.
- User clicks Upload.
- UI shows upload progress and backend status.
- On success, user can process or open the document.
- On failure, UI shows a specific error and retry action.

## Review Flow

- User opens a document.
- Status badge shows `Uploaded`, `Processing`, `Reviewed`, or `Error`.
- User clicks Process if indexing has not completed.
- User clicks Summarize or Run Review.
- Review findings render in sections:
  - Summary
  - Key Points
  - Risks
  - Missing Sections
  - Unclear Language
  - Suggested Improvements
  - Important Clauses
  - Confidence Score
  - Disclaimer

## Chat Flow

- User opens Chat from a document.
- Chat history loads for that document.
- User asks a question.
- Assistant response appears with source snippets.
- If evidence is missing, assistant says so clearly.

## Compare Flow

- User chooses a base document and comparison document.
- User clicks Compare.
- UI renders added, removed, changed, and risk-related differences.

## Report Flow

- User opens Report from a reviewed document.
- UI fetches generated report.
- User can download Markdown.

## Settings Flow

- User sees Firebase and API connection status placeholders.
- User can view environment setup guidance.
- Secrets are not entered into the browser in the MVP.

## Responsive Behavior

- Desktop: persistent sidebar and two-column review layouts where useful.
- Tablet: sidebar remains narrow, content stacks sooner.
- Mobile: sidebar becomes top navigation, document cards stack, chat fills screen width.

