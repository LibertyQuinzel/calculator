# Calculator App (React + Node.js)

Basic calculator app with:
- React frontend keypad and expression display
- Node.js (Express) backend that evaluates expressions via `calculate(expression)`

## Features

Frontend buttons:
- Numbers: `0-9`, `.`
- Functions: `+`, `-`, `x`, `÷`, `%`, `=`, `+/-`, `Clear`, `Backspace`

Behavior:
- Expression is built as a string while clicking buttons
- `Clear` and `Backspace` are handled on frontend
- On `=`, frontend posts current expression to backend `/calculate`
- Backend evaluates and returns string result

## Run

From project root:

```bash
npm install
npm install --prefix frontend
npm install --prefix backend
npm run dev
```

Services:
- Frontend: http://localhost:5173
- Backend: http://localhost:3001

## Backend API

`POST /calculate`

Request body:

```json
{ "expression": "12+3x2" }
```

Response:

```json
{ "result": "18" }
```
