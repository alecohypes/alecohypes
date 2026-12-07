# Repository standard

A checklist for every repository that appears on this profile. The goal: a recruiter or reviewer understands the project in 30 seconds and can run it in five minutes.

## Naming

- `kebab-case`, in English, describing the product rather than the course or client: `clinic-landing-pages`, not `landing-ergo` or `Projeto1`.
- Academic work gets a prefix that groups it: `uni-oop-chatbots`, `uni-data-structures`.
- No empty repositories on the public profile. Create the repository when there is a first commit.

## About box (GitHub sidebar)

- **Description:** one sentence, what it does and for whom: *"Java chatbots demonstrating inheritance, interfaces and polymorphism, with a web UI."*
- **Website:** the live demo, when there is one.
- **Topics:** 4–8 lowercase topics: language, framework, domain. Example: `java`, `oop`, `chatbot`, `university-project`.

## Files every project should have

| File | Purpose |
| --- | --- |
| `README.md` | Follows `docs/templates/PROJECT_README.md` |
| `.env.example` | Every variable the app reads, with safe placeholder values and a comment each |
| `.gitignore` | Excludes `node_modules`, build output, `.env*` (except `.env.example`), IDE files |
| `LICENSE` | MIT for personal and academic projects you want others to reuse. None for client code |
| `docs/` | Architecture notes, decisions (ADRs), screenshots |
| `.github/workflows/ci.yml` | Lint, type check and tests on every pull request |

## README essentials

1. One-line summary and a screenshot or GIF.
2. Problem and solution, in two or three sentences.
3. Features as a short list.
4. Stack.
5. Getting started: prerequisites, install, environment, run, test.
6. Project structure (top-level folders only).
7. My role, if it was a team project.
8. License.

## Folder structure (typical full stack project)

```
.
├── apps/ or src/        application code
├── tests/ or e2e/       automated tests
├── docs/                architecture, decisions, screenshots
├── scripts/             one-off and maintenance scripts
├── .github/workflows/   CI
├── .env.example
├── README.md
└── LICENSE
```

## Security and confidentiality

- Never commit `.env`, keys, tokens or database dumps. Enable GitHub secret scanning and push protection.
- Client projects stay private. Describe them on the profile at a high level only: no client data, partner names, internal URLs or code.
- Remove archives (`.zip`) and generated files from repositories; they bloat history and may leak data.

## Commits and branches

- Conventional Commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`.
- Work in short-lived branches (`feat/<topic>`), merge through pull requests, keep `main` deployable.
